import type { Types } from 'mongoose';
import { PersonModel } from '../models/Person.js';
import { SessionModel } from '../models/Session.js';
import { UserModel, type UserDocument, type UserRole } from '../models/User.js';
import { AppError } from '../utils/AppError.js';
import { withDuplicateMessage } from '../utils/mongoErrors.js';
import { hashPassword } from '../utils/password.js';
import { publishAccessChanged } from './changeBus.js';
import type { Viewer } from './viewerService.js';

/** The superadmin is only ever created by the seeder. */
export type AssignableRole = Exclude<UserRole, 'superadmin'>;

export interface Login {
  id: string;
  email: string;
  role: UserRole;
  personId: string;
}

export interface LoginInput {
  email: string;
  password: string;
  role: AssignableRole;
  personId: Types.ObjectId;
}

const toLogin = (user: Pick<UserDocument, '_id' | 'email' | 'role' | 'personId'>): Login => ({
  id: user._id.toString(),
  email: user.email,
  role: user.role,
  personId: user.personId?.toString() ?? '',
});

export const listLogins = async (): Promise<Login[]> =>
  (await UserModel.find().sort({ email: 1 })).map(toLogin);

/** The password is temporary: the person chooses their own when they first sign in. */
export const createLogin = async (input: LoginInput): Promise<Login> => {
  const person = await PersonModel.findOne({ _id: input.personId, active: true }).lean();
  if (!person) throw new AppError(400, 'That person is not on the team list');
  if (await UserModel.exists({ personId: input.personId })) {
    throw new AppError(409, 'That person already has a login');
  }
  const passwordHash = await hashPassword(input.password);
  const user = await withDuplicateMessage('That email already has a login', () =>
    UserModel.create({
      name: person.name,
      email: input.email,
      role: input.role,
      personId: input.personId,
      passwordHash,
      mustChangePassword: true,
    }),
  );
  return toLogin(user);
};

const findManageable = async (viewer: Viewer, id: Types.ObjectId): Promise<UserDocument> => {
  const user = await UserModel.findById(id);
  if (!user) throw new AppError(404, 'That login no longer exists');
  // This also means there is always at least one admin left.
  if (user.id === viewer.userId) throw new AppError(400, 'You cannot change your own login here');
  if (user.role === 'superadmin') throw new AppError(403, 'The superadmin login cannot be changed here');
  return user;
};

export const updateLogin = async (
  viewer: Viewer,
  id: Types.ObjectId,
  update: { role?: AssignableRole | undefined; password?: string | undefined },
): Promise<Login> => {
  const user = await findManageable(viewer, id);
  if (update.role) {
    if (update.role === 'user' && !user.personId) {
      throw new AppError(400, 'A member login needs a person from the team list');
    }
    user.role = update.role;
  }
  if (update.password) {
    user.passwordHash = await hashPassword(update.password);
    user.mustChangePassword = true;
  }
  await user.save();
  if (update.password) await SessionModel.deleteMany({ user: user._id });
  publishAccessChanged();
  return toLogin(user);
};

export const deleteLogin = async (viewer: Viewer, id: Types.ObjectId): Promise<void> => {
  const user = await findManageable(viewer, id);
  await user.deleteOne();
  await SessionModel.deleteMany({ user: user._id });
  publishAccessChanged();
};
