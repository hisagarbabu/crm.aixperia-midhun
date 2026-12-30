import { Router } from 'express';
import { remove as removeSampleData } from '../controllers/sampleDataController.js';
import { authenticate, authorize } from '../middleware/authenticate.js';
import { withViewer } from '../middleware/viewer.js';
import { authRoutes } from './authRoutes.js';
import { calendarEventRoutes } from './calendarEventRoutes.js';
import { customerRoutes } from './customerRoutes.js';
import { personRoutes } from './personRoutes.js';
import { projectRoutes } from './projectRoutes.js';
import { taskRoutes } from './taskRoutes.js';
import { teamSettingsRoutes } from './teamSettingsRoutes.js';
import { ticketRoutes } from './ticketRoutes.js';
import { userRoutes } from './userRoutes.js';
import { workspaceRoutes } from './workspaceRoutes.js';

export const apiRoutes = Router();

// The deploy workflow checks this route.
apiRoutes.get('/', (_req, res) => {
  res.json({ success: true, data: { status: 'ok' } });
});

apiRoutes.use('/auth', authRoutes);

// Everything below needs a signed-in user who has chosen their own password.
apiRoutes.use(authenticate, withViewer);
apiRoutes.use('/workspace', workspaceRoutes);
apiRoutes.use('/people', personRoutes);
apiRoutes.use('/projects', projectRoutes);
apiRoutes.use('/tasks', taskRoutes);
apiRoutes.use('/tickets', ticketRoutes);
apiRoutes.use('/events', calendarEventRoutes);
apiRoutes.use('/customers', customerRoutes);
apiRoutes.use('/team-settings', teamSettingsRoutes);
apiRoutes.use('/users', userRoutes);
apiRoutes.delete('/sample-data', authorize('admin'), removeSampleData);
