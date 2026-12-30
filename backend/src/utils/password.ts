import bcrypt from 'bcryptjs';
import { z } from 'zod';

const BCRYPT_ROUNDS = 12;
// bcrypt ignores everything after 72 bytes.
const MAX_PASSWORD_BYTES = 72;

export const newPasswordSchema = z
  .string()
  .min(12, 'Password must be at least 12 characters')
  .refine((p) => Buffer.byteLength(p) <= MAX_PASSWORD_BYTES, 'Password is too long');

export const hashPassword = (password: string): Promise<string> =>
  bcrypt.hash(password, BCRYPT_ROUNDS);

const placeholderHash = hashPassword('no-such-user');

/** Takes the same time when there is no user, so response time does not reveal valid emails. */
export const verifyPassword = async (
  password: string,
  hash: string | undefined,
): Promise<boolean> => {
  const matches = await bcrypt.compare(password, hash ?? (await placeholderHash));
  return hash !== undefined && matches;
};
