import type { Request, Response } from 'express';
import { removeSampleData } from '../services/sampleDataService.js';

export const remove = async (_req: Request, res: Response) => {
  res.json({ success: true, data: { removed: await removeSampleData() } });
};
