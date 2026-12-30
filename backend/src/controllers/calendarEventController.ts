import type { Request, Response } from 'express';
import { z } from 'zod';
import { EVENT_TYPES, MAX_REPEATS, TEAM_IDS } from '../config/domain.js';
import { viewerOf } from '../middleware/viewer.js';
import * as calendarEventService from '../services/calendarEventService.js';
import {
  NOTHING_TO_SAVE,
  day,
  hasChanges,
  objectId,
  optionalObjectId,
  requiredText,
  text,
  time,
} from '../utils/fields.js';
import { idParam, sendChanges } from '../utils/requestHelpers.js';

const eventFields = z
  .object({
    type: z.enum(EVENT_TYPES),
    team: z.enum(TEAM_IDS),
    title: requiredText(120),
    start: time,
    end: time,
    who: z.array(objectId).max(300),
    projectId: optionalObjectId,
    client: text(80),
    place: text(300),
    note: text(2000),
  })
  .partial();

export const createEventsSchema = eventFields
  .required({ team: true, title: true, start: true, end: true })
  .extend({ dates: z.array(day).min(1).max(MAX_REPEATS) });
export const updateEventSchema = eventFields
  .extend({ date: day.optional(), cancelled: z.boolean().optional() })
  .refine(hasChanges, NOTHING_TO_SAVE);

export const create = async (
  req: Request<unknown, unknown, z.infer<typeof createEventsSchema>>,
  res: Response,
) => {
  const { dates, ...event } = req.body;
  sendChanges(req, res, await calendarEventService.createEvents(viewerOf(req), event, dates), 201);
};

export const update = async (
  req: Request<{ id: string }, unknown, z.infer<typeof updateEventSchema>>,
  res: Response,
) => {
  sendChanges(req, res, await calendarEventService.updateEvent(viewerOf(req), idParam(req), req.body));
};

export const remove = async (req: Request, res: Response) => {
  const following = req.query.following === 'true';
  sendChanges(req, res, await calendarEventService.deleteEvent(viewerOf(req), idParam(req), following));
};
