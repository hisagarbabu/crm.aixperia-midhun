import { Router } from 'express';
import {
  create,
  createTicketSchema,
  remove,
  update,
  updateTicketSchema,
} from '../controllers/ticketController.js';
import { validateBody } from '../middleware/validateBody.js';
import { requireFeature } from '../middleware/viewer.js';

export const ticketRoutes = Router();

ticketRoutes.use(requireFeature('queries'));
ticketRoutes.post('/', validateBody(createTicketSchema), create);
ticketRoutes.patch('/:id', validateBody(updateTicketSchema), update);
ticketRoutes.delete('/:id', remove);
