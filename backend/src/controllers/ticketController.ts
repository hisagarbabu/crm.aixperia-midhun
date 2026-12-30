import type { Request, Response } from 'express';
import { z } from 'zod';
import { PRIORITIES, TEAM_IDS, TICKET_STATUSES } from '../config/domain.js';
import { viewerOf } from '../middleware/viewer.js';
import * as ticketService from '../services/ticketService.js';
import {
  NOTHING_TO_SAVE,
  hasChanges,
  optionalDay,
  optionalObjectId,
  requiredText,
  text,
} from '../utils/fields.js';
import { idParam, sendChanges } from '../utils/requestHelpers.js';

const ticketFields = z
  .object({
    subscriber: requiredText(80),
    title: requiredText(140),
    details: text(2000),
    category: text(40),
    via: text(40),
    team: z.enum(TEAM_IDS),
    personId: optionalObjectId,
    priority: z.enum(PRIORITIES),
    due: optionalDay,
    status: z.enum(TICKET_STATUSES),
    resolution: text(2000),
  })
  .partial();

export const createTicketSchema = ticketFields.required({ subscriber: true, title: true, team: true });
export const updateTicketSchema = ticketFields.refine(hasChanges, NOTHING_TO_SAVE);

export const create = async (
  req: Request<unknown, unknown, z.infer<typeof createTicketSchema>>,
  res: Response,
) => {
  sendChanges(req, res, await ticketService.createTicket(viewerOf(req), req.body), 201);
};

export const update = async (
  req: Request<{ id: string }, unknown, z.infer<typeof updateTicketSchema>>,
  res: Response,
) => {
  sendChanges(req, res, await ticketService.updateTicket(idParam(req), req.body));
};

export const remove = async (req: Request, res: Response) => {
  sendChanges(req, res, await ticketService.deleteTicket(idParam(req)));
};
