import { Router } from 'express';
import { stream } from '../controllers/workspaceController.js';

export const workspaceRoutes = Router();

workspaceRoutes.get('/stream', stream);
