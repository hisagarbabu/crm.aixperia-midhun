import { Router } from 'express';
import {
  addNote,
  contactNoteSchema,
  create,
  createCustomerSchema,
  remove,
  renew,
  renewalSchema,
  update,
  updateCustomerSchema,
} from '../controllers/customerController.js';
import { authorize } from '../middleware/authenticate.js';
import { validateBody } from '../middleware/validateBody.js';
import { requireFeature } from '../middleware/viewer.js';

export const customerRoutes = Router();

customerRoutes.use(requireFeature('crm'));
customerRoutes.post('/', validateBody(createCustomerSchema), create);
customerRoutes.patch('/:id', validateBody(updateCustomerSchema), update);
customerRoutes.post('/:id/notes', validateBody(contactNoteSchema), addNote);
customerRoutes.post('/:id/renewals', validateBody(renewalSchema), renew);
customerRoutes.delete('/:id', authorize('admin'), remove);
