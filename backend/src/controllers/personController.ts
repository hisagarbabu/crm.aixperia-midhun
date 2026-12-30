import type { Request, Response } from 'express';
import { z } from 'zod';
import { TEAM_IDS } from '../config/domain.js';
import { viewerOf } from '../middleware/viewer.js';
import * as personService from '../services/personService.js';
import { requiredText, text } from '../utils/fields.js';
import { idParam, sendChanges } from '../utils/requestHelpers.js';

export const createPersonSchema = z.object({
  name: requiredText(60),
  team: z.enum(TEAM_IDS),
  title: text(60).default(''),
});

export const create = async (
  req: Request<unknown, unknown, z.infer<typeof createPersonSchema>>,
  res: Response,
) => {
  sendChanges(req, res, await personService.createPerson(req.body), 201);
};

export const remove = async (req: Request, res: Response) => {
  sendChanges(req, res, await personService.removePerson(viewerOf(req), idParam(req)));
};
