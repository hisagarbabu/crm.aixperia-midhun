// Adds made-up records to look around with. An admin can remove them in the app.
import { connectDatabase, disconnectDatabase } from '../config/db.js';
import { addSampleData } from '../services/sampleDataService.js';

try {
  await connectDatabase();
  console.log((await addSampleData()) ? 'Sample data added' : 'Sample data exists already, nothing changed');
} catch (error) {
  console.error('Adding sample data failed:', error instanceof Error ? error.message : error);
  process.exitCode = 1;
} finally {
  await disconnectDatabase();
}
