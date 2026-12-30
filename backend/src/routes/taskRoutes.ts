import { Router } from 'express';
import { create, createTaskSchema, remove, update, updateTaskSchema } from '../controllers/taskController.js';
import { validateBody } from '../middleware/validateBody.js';
import { requireFeature } from '../middleware/viewer.js';

export const taskRoutes = Router();

// The service checks that members only change their own tasks.
taskRoutes.use(requireFeature('log'));
taskRoutes.post('/', validateBody(createTaskSchema), create);
taskRoutes.patch('/:id', validateBody(updateTaskSchema), update);
taskRoutes.delete('/:id', remove);
