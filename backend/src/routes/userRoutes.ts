import { Router } from 'express';
import {
  create,
  createUserSchema,
  list,
  remove,
  update,
  updateUserSchema,
} from '../controllers/userController.js';
import { authorize } from '../middleware/authenticate.js';
import { validateBody } from '../middleware/validateBody.js';

export const userRoutes = Router();

userRoutes.use(authorize('admin'));
userRoutes.get('/', list);
userRoutes.post('/', validateBody(createUserSchema), create);
userRoutes.patch('/:id', validateBody(updateUserSchema), update);
userRoutes.delete('/:id', remove);
