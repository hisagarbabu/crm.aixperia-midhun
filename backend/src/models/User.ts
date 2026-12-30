import { Schema, model, type HydratedDocument, type Types } from 'mongoose';

export const USER_ROLES = ['superadmin', 'admin', 'user'] as const;
export type UserRole = (typeof USER_ROLES)[number];

export interface User {
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  /** Their entry on the team list. An admin may have none. */
  personId: Types.ObjectId | null;
  /** True while they still use the password an admin gave them. */
  mustChangePassword: boolean;
}

export type UserDocument = HydratedDocument<User>;

const userSchema = new Schema<User>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    // Left out of queries unless asked for with .select('+passwordHash').
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: USER_ROLES, default: 'user' },
    personId: { type: Schema.Types.ObjectId, ref: 'Person', default: null },
    mustChangePassword: { type: Boolean, default: false },
  },
  { timestamps: true },
);

// One login per person.
userSchema.index(
  { personId: 1 },
  { unique: true, partialFilterExpression: { personId: { $type: 'objectId' } } },
);

export const UserModel = model<User>('User', userSchema);
