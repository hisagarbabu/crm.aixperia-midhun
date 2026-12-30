import { Router } from 'express';
import {
  create,
  createProjectSchema,
  remove,
  update,
  updateProjectSchema,
} from '../controllers/projectController.js';
import { authorize } from '../middleware/authenticate.js';
import { validateBody } from '../middleware/validateBody.js';

export const projectRoutes = Router();

projectRoutes.use(authorize('admin'));
projectRoutes.post('/', validateBody(createProjectSchema), create);
projectRoutes.patch('/:id', validateBody(updateProjectSchema), update);
projectRoutes.delete('/:id', remove);
