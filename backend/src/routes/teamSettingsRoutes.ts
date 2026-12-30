import { Router } from 'express';
import { update, updateFeaturesSchema } from '../controllers/teamSettingsController.js';
import { authorize } from '../middleware/authenticate.js';
import { validateBody } from '../middleware/validateBody.js';

export const teamSettingsRoutes = Router();

teamSettingsRoutes.patch('/:team', authorize('admin'), validateBody(updateFeaturesSchema), update);
