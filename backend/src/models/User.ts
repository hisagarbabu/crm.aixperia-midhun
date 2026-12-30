import { Schema, model, type HydratedDocument } from 'mongoose';

export const USER_ROLES = ['superadmin', 'admin', 'user'] as const;
export type UserRole = (typeof USER_ROLES)[number];

export interface User {
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
}

export type UserDocument = HydratedDocument<User>;

const userSchema = new Schema<User>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    // Left out of queries unless asked for with .select('+passwordHash').
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: USER_ROLES, default: 'user' },
  },
  { timestamps: true },
);

export const UserModel = model<User>('User', userSchema);
