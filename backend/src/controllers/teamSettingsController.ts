import type { Request, Response } from 'express';
import { z } from 'zod';
import { FEATURE_IDS, TEAM_IDS } from '../config/domain.js';
import * as teamSettingsService from '../services/teamSettingsService.js';
import { AppError } from '../utils/AppError.js';
import { NOTHING_TO_SAVE, hasChanges } from '../utils/fields.js';
import { sendChanges } from '../utils/requestHelpers.js';

export const updateFeaturesSchema = z.object({
  features: z.partialRecord(z.enum(FEATURE_IDS), z.boolean()).refine(hasChanges, NOTHING_TO_SAVE),
});

export const update = async (
  req: Request<{ team: string }, unknown, z.infer<typeof updateFeaturesSchema>>,
  res: Response,
) => {
  const team = TEAM_IDS.find((id) => id === req.params.team);
  if (!team) throw new AppError(404, 'Not found');
  sendChanges(req, res, await teamSettingsService.updateTeamFeatures(team, req.body.features));
};
