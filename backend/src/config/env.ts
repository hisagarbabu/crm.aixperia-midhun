import { z } from 'zod';
import { newPasswordSchema } from '../utils/password.js';

const PASSWORD_PLACEHOLDER = 'your_secure_password';

// Docker Compose passes variables that are not set as empty strings.
const emptyToUndefined = (value: unknown): unknown => (value === '' ? undefined : value);

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().int().positive().default(5000),
  MONGO_URI: z.string().min(1),
  // The length check also rejects the placeholder in .env.sample.
  JWT_SECRET: z.string().min(32, 'must be at least 32 characters (openssl rand -hex 32)'),
  CORS_ORIGIN: z.string().min(1),
  SUPERADMIN_EMAIL: z.preprocess(
    emptyToUndefined,
    z.string().trim().toLowerCase().pipe(z.email()).default('superadmin@admin.com'),
  ),
  // Optional: only needed until the superadmin has been created.
  SUPERADMIN_PASSWORD: z.preprocess(
    emptyToUndefined,
    newPasswordSchema
      .refine((p) => p !== PASSWORD_PLACEHOLDER, 'replace the placeholder with your own password')
      .optional(),
  ),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  // Names and reasons only: never print the values.
  const problems = parsed.error.issues.map((i) => `  ${i.path.join('.')}: ${i.message}`);
  console.error(`Invalid environment variables:\n${problems.join('\n')}`);
  process.exit(1);
}

export const env = parsed.data;
export const isProduction = env.NODE_ENV === 'production';
