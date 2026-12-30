import { env } from '../config/env.js';
import { UserModel } from '../models/User.js';
import { hashPassword } from '../utils/password.js';

export type SeedResult = 'created' | 'exists' | 'emailInUse' | 'notConfigured';

export const SEED_MESSAGES: Record<SeedResult, string> = {
  created: 'Superadmin created',
  exists: 'Superadmin already exists, nothing changed',
  emailInUse: 'Superadmin not created: SUPERADMIN_EMAIL belongs to a user with another role',
  notConfigured: 'Superadmin not created: SUPERADMIN_PASSWORD is not set',
};

const isDuplicateKeyError = (error: unknown): boolean =>
  error instanceof Error && 'code' in error && error.code === 11000;

const findExisting = async (): Promise<SeedResult | null> => {
  if (await UserModel.exists({ role: 'superadmin' })) return 'exists';
  // Never promote an existing account: its owner may not be the superadmin.
  if (await UserModel.exists({ email: env.SUPERADMIN_EMAIL })) return 'emailInUse';
  return null;
};

/** Safe to run any number of times. Never changes an existing user. */
export const seedSuperadmin = async (): Promise<SeedResult> => {
  const existing = await findExisting();
  if (existing) return existing;
  if (!env.SUPERADMIN_PASSWORD) return 'notConfigured';

  // The unique email index must exist before two seeders can safely run at once.
  await UserModel.init();
  try {
    await UserModel.create({
      name: 'Super Admin',
      email: env.SUPERADMIN_EMAIL,
      passwordHash: await hashPassword(env.SUPERADMIN_PASSWORD),
      role: 'superadmin',
    });
    return 'created';
  } catch (error) {
    if (!isDuplicateKeyError(error)) throw error;
    return (await findExisting()) ?? 'emailInUse';
  }
};
