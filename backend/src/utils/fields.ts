import { Types } from 'mongoose';
import { z } from 'zod';

// Building blocks for request schemas. The browser sends '' for an empty field.
export const text = (max: number) => z.string().trim().max(max);
export const requiredText = (max: number) => z.string().trim().min(1, 'is required').max(max);

export const day = z.iso.date('must be a date');
export const optionalDay = z.union([z.literal(''), day], 'must be a date');
export const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'must be a time');

export const objectId = z
  .string()
  .regex(/^[0-9a-f]{24}$/i, 'is not valid')
  .transform((id) => new Types.ObjectId(id));
export const optionalObjectId = z.union([z.literal('').transform(() => null), objectId], 'is not valid');

export const optionalAmount = z.union(
  [z.literal('').transform(() => null), z.number().min(0).max(1e12)],
  'must be a number of 0 or more',
);

export const hasChanges = (body: object): boolean => Object.keys(body).length > 0;
export const NOTHING_TO_SAVE = 'Nothing to save';
