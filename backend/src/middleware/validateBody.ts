import type { RequestHandler } from 'express';
import type { ZodType } from 'zod';
import { AppError } from '../utils/AppError.js';

export const validateBody =
  <T>(schema: ZodType<T>): RequestHandler<any, any, T> =>
  (req, _res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      const problems = result.error.issues.map((i) => `${i.path.join('.') || 'body'}: ${i.message}`);
      throw new AppError(400, problems.join('; '));
    }
    req.body = result.data;
    next();
  };
