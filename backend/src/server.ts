import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { connectDatabase } from './config/db.js';
import { env } from './config/env.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';
import { apiRoutes } from './routes/index.js';
import { ensureInternalProject } from './services/projectService.js';
import { SEED_MESSAGES, seedSuperadmin } from './services/superadminSeeder.js';

const app = express();

// One proxy (nginx) in front in production: needed for the real client IP in rate limits.
app.set('trust proxy', 1);

app.use(helmet());
app.use(cors({ origin: env.CORS_ORIGIN, credentials: true }));
app.use(express.json());
app.use(cookieParser());

app.use('/api', apiRoutes);

app.use(notFound);
app.use(errorHandler);

try {
  await connectDatabase();
} catch (error) {
  console.error('Could not connect to MongoDB:', error instanceof Error ? error.message : error);
  process.exit(1);
}

try {
  console.log(SEED_MESSAGES[await seedSuperadmin()]);
} catch (error) {
  // Existing users can still sign in, so keep starting.
  console.error('Superadmin seeding failed:', error instanceof Error ? error.message : error);
}

try {
  await ensureInternalProject();
} catch (error) {
  console.error('Could not set up the internal project:', error instanceof Error ? error.message : error);
}

app.listen(env.PORT, () => {
  console.log(`Server is running on port ${env.PORT}`);
});
