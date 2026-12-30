import { Router } from 'express';
import {
  create,
  createEventsSchema,
  remove,
  update,
  updateEventSchema,
} from '../controllers/calendarEventController.js';
import { validateBody } from '../middleware/validateBody.js';
import { requireFeature } from '../middleware/viewer.js';

export const calendarEventRoutes = Router();

calendarEventRoutes.use(requireFeature('calendar'));
calendarEventRoutes.post('/', validateBody(createEventsSchema), create);
calendarEventRoutes.patch('/:id', validateBody(updateEventSchema), update);
calendarEventRoutes.delete('/:id', remove);
