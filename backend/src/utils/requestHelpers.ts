import type { Request, Response } from 'express';
import { Types } from 'mongoose';
import { viewerOf } from '../middleware/viewer.js';
import { visibleChange } from '../services/visibility.js';
import type { Change } from '../services/workspaceRecords.js';
import { AppError } from './AppError.js';

export const idParam = (req: Request<any, any, any, any>): Types.ObjectId => {
  const id: unknown = req.params.id;
  if (typeof id !== 'string' || !/^[0-9a-f]{24}$/i.test(id)) throw new AppError(404, 'Not found');
  return new Types.ObjectId(id);
};

/** Answers a save with the changed records, as this user may see them. */
export const sendChanges = (
  req: Request<any, any, any, any>,
  res: Response,
  changes: Change[],
  status = 200,
): void => {
  const viewer = viewerOf(req);
  res.status(status).json({
    success: true,
    data: { changes: changes.map((change) => visibleChange(viewer, change)) },
  });
};
