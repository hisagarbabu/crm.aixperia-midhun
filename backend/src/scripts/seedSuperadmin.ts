// Creates the superadmin from SUPERADMIN_EMAIL and SUPERADMIN_PASSWORD, if there is none yet.
import { connectDatabase, disconnectDatabase } from '../config/db.js';
import { SEED_MESSAGES, seedSuperadmin } from '../services/superadminSeeder.js';

try {
  await connectDatabase();
  const result = await seedSuperadmin();
  console.log(SEED_MESSAGES[result]);
  if (result === 'emailInUse' || result === 'notConfigured') process.exitCode = 1;
} catch (error) {
  console.error('Seeding failed:', error instanceof Error ? error.message : error);
  process.exitCode = 1;
} finally {
  await disconnectDatabase();
}
