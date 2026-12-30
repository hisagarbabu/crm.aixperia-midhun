import { Router } from 'express';
import { authRoutes } from './authRoutes.js';

export const apiRoutes = Router();

// The deploy workflow checks this route.
apiRoutes.get('/', (_req, res) => {
  res.json({ success: true, data: { status: 'ok' } });
});

apiRoutes.use('/auth', authRoutes);
