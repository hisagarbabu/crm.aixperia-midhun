import { Router } from 'express';
import { create, createPersonSchema, remove } from '../controllers/personController.js';
import { authorize } from '../middleware/authenticate.js';
import { validateBody } from '../middleware/validateBody.js';

export const personRoutes = Router();

personRoutes.use(authorize('admin'));
personRoutes.post('/', validateBody(createPersonSchema), create);
personRoutes.delete('/:id', remove);
