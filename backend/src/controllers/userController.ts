import type { Request, Response } from 'express';
import { z } from 'zod';
import { viewerOf } from '../middleware/viewer.js';
import * as userService from '../services/userService.js';
import { NOTHING_TO_SAVE, hasChanges, objectId } from '../utils/fields.js';
import { newPasswordSchema } from '../utils/password.js';
import { idParam } from '../utils/requestHelpers.js';

const role = z.enum(['admin', 'user']);

export const createUserSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email()),
  password: newPasswordSchema,
  role,
  personId: objectId,
});
export const updateUserSchema = z
  .object({ role: role.optional(), password: newPasswordSchema.optional() })
  .refine(hasChanges, NOTHING_TO_SAVE);

export const list = async (_req: Request, res: Response) => {
  res.json({ success: true, data: { users: await userService.listLogins() } });
};

export const create = async (
  req: Request<unknown, unknown, z.infer<typeof createUserSchema>>,
  res: Response,
) => {
  res.status(201).json({ success: true, data: { user: await userService.createLogin(req.body) } });
};

export const update = async (
  req: Request<{ id: string }, unknown, z.infer<typeof updateUserSchema>>,
  res: Response,
) => {
  const user = await userService.updateLogin(viewerOf(req), idParam(req), req.body);
  res.json({ success: true, data: { user } });
};

export const remove = async (req: Request, res: Response) => {
  await userService.deleteLogin(viewerOf(req), idParam(req));
  res.json({ success: true, data: null });
};
