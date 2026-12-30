// Creates an admin user. The password is asked for, so it stays out of the shell history.
import { createInterface } from 'node:readline/promises';
import { Writable } from 'node:stream';
import { z } from 'zod';
import { connectDatabase, disconnectDatabase } from '../config/db.js';
import { UserModel } from '../models/User.js';
import { hashPassword, newPasswordSchema } from '../utils/password.js';

const askHidden = async (question: string): Promise<string> => {
  process.stdout.write(question);
  const silent = new Writable({ write: (_chunk, _encoding, done) => done() });
  const readline = createInterface({
    input: process.stdin,
    output: silent,
    terminal: process.stdin.isTTY === true,
  });
  readline.on('SIGINT', () => process.exit(130));
  const answer = await readline.question('');
  readline.close();
  process.stdout.write('\n');
  return answer;
};

const main = async (): Promise<void> => {
  const args = z.tuple([z.email(), z.string().trim().min(1)]).safeParse(process.argv.slice(2));
  if (!args.success) throw new Error('Usage: createAdmin <email> "<name>"');
  const [email, name] = args.data;

  await connectDatabase();
  if (await UserModel.exists({ email: email.toLowerCase() })) {
    throw new Error('A user with this email already exists');
  }

  const password = newPasswordSchema.safeParse(await askHidden('Password (min. 12 characters): '));
  if (!password.success) throw new Error(password.error.issues[0]?.message);

  await UserModel.create({
    email,
    name,
    role: 'admin',
    passwordHash: await hashPassword(password.data),
  });
  console.log(`Admin ${email} created`);
};

try {
  await main();
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
} finally {
  await disconnectDatabase();
}
