import type { Request, Response } from 'express';
import { z } from 'zod';
import { PRIORITIES, TASK_STATUSES } from '../config/domain.js';
import { viewerOf } from '../middleware/viewer.js';
import * as taskService from '../services/taskService.js';
import {
  NOTHING_TO_SAVE,
  day,
  hasChanges,
  objectId,
  optionalDay,
  requiredText,
  text,
  time,
} from '../utils/fields.js';
import { idParam, sendChanges } from '../utils/requestHelpers.js';

const taskFields = z
  .object({
    title: requiredText(140),
    date: day,
    due: optionalDay,
    start: time,
    end: time,
    priority: z.enum(PRIORITIES),
    status: z.enum(TASK_STATUSES),
    note: text(240),
  })
  .partial();

export const createTaskSchema = taskFields
  .required({ title: true, date: true, start: true, end: true })
  .extend({ personId: objectId, projectId: objectId, stageId: text(64).optional() });
export const updateTaskSchema = taskFields.refine(hasChanges, NOTHING_TO_SAVE);

export const create = async (
  req: Request<unknown, unknown, z.infer<typeof createTaskSchema>>,
  res: Response,
) => {
  sendChanges(req, res, await taskService.createTask(viewerOf(req), req.body), 201);
};

export const update = async (
  req: Request<{ id: string }, unknown, z.infer<typeof updateTaskSchema>>,
  res: Response,
) => {
  sendChanges(req, res, await taskService.updateTask(viewerOf(req), idParam(req), req.body));
};

export const remove = async (req: Request, res: Response) => {
  sendChanges(req, res, await taskService.deleteTask(viewerOf(req), idParam(req)));
};
