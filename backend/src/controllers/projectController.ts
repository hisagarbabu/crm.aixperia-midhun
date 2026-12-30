import type { Request, Response } from 'express';
import { z } from 'zod';
import { PROJECT_STATUSES, STAGE_OWNERS, STAGE_STATUSES, TEAM_IDS } from '../config/domain.js';
import * as projectService from '../services/projectService.js';
import {
  NOTHING_TO_SAVE,
  day,
  hasChanges,
  objectId,
  optionalAmount,
  optionalDay,
  requiredText,
  text,
} from '../utils/fields.js';
import { idParam, sendChanges } from '../utils/requestHelpers.js';

const stageSchema = z
  .object({
    id: requiredText(64),
    stage: requiredText(80),
    by: z.enum(STAGE_OWNERS),
    start: day,
    end: day,
    days: z.number().int().min(1).max(1000),
    status: z.enum(STAGE_STATUSES),
  })
  .refine((stage) => stage.end >= stage.start, 'the end date must not be before the start date');

const projectFields = z
  .object({
    name: requiredText(80),
    client: text(80),
    manager: text(60),
    startDate: optionalDay,
    deliveryDate: optionalDay,
    daysOff: text(400),
    status: z.enum(PROJECT_STATUSES),
    details: z
      .object({
        stage: text(40),
        value: optionalAmount,
        source: text(80),
        mode: text(40),
        people: optionalAmount,
        passed: optionalAmount,
        sessions: optionalAmount,
        type: text(40),
        release: text(80),
        bugs: optionalAmount,
        phase: text(40),
        users: optionalAmount,
        modules: text(80),
      })
      .partial(),
    schedule: z
      .array(stageSchema)
      .max(200)
      .refine(
        (stages) => new Set(stages.map((stage) => stage.id)).size === stages.length,
        'stage ids must be different',
      ),
    access: z.object({
      teams: z.array(z.enum(TEAM_IDS)).max(TEAM_IDS.length),
      people: z.array(objectId).max(300),
    }),
  })
  .partial();

export const createProjectSchema = projectFields
  .required({ name: true })
  .extend({ team: z.enum(TEAM_IDS) });
export const updateProjectSchema = projectFields.refine(hasChanges, NOTHING_TO_SAVE);

export const create = async (
  req: Request<unknown, unknown, z.infer<typeof createProjectSchema>>,
  res: Response,
) => {
  sendChanges(req, res, await projectService.createProject(req.body), 201);
};

export const update = async (
  req: Request<{ id: string }, unknown, z.infer<typeof updateProjectSchema>>,
  res: Response,
) => {
  sendChanges(req, res, await projectService.updateProject(idParam(req), req.body));
};

export const remove = async (req: Request, res: Response) => {
  sendChanges(req, res, await projectService.deleteProject(idParam(req)));
};
