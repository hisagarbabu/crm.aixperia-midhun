import { SessionModel } from '../models/Session.js';
import { UserModel, type UserDocument, type UserRole } from '../models/User.js';
import { AppError } from '../utils/AppError.js';
import {
  REFRESH_TOKEN_TTL_MS,
  createRefreshToken,
  hashRefreshToken,
  signAccessToken,
} from '../utils/authTokens.js';
import { hashPassword, verifyPassword } from '../utils/password.js';

export interface PublicUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  mustChangePassword: boolean;
}

const toPublicUser = (user: UserDocument): PublicUser => ({
  id: user.id,
  name: user.name,
  email: user.email,
  role: user.role,
  mustChangePassword: user.mustChangePassword,
});

export const login = async (email: string, password: string) => {
  const user = await UserModel.findOne({ email }).select('+passwordHash');
  const valid = await verifyPassword(password, user?.passwordHash);
  if (!user || !valid) throw new AppError(401, 'Incorrect email or password');

  const refreshToken = createRefreshToken();
  await SessionModel.create({
    user: user._id,
    tokenHash: hashRefreshToken(refreshToken),
    expiresAt: new Date(Date.now() + REFRESH_TOKEN_TTL_MS),
  });

  return {
    user: toPublicUser(user),
    accessToken: signAccessToken({ id: user.id, role: user.role }),
    refreshToken,
  };
};

/** The session keeps its original expiry, so users sign in again after 7 days. */
export const refreshAccessToken = async (refreshToken: string): Promise<string> => {
  const session = await SessionModel.findOne({
    tokenHash: hashRefreshToken(refreshToken),
    // MongoDB removes expired sessions with a delay, so check here too.
    expiresAt: { $gt: new Date() },
  });
  const user = session && (await UserModel.findById(session.user));
  if (!user) throw new AppError(401, 'Session expired');
  return signAccessToken({ id: user.id, role: user.role });
};

export const logout = async (refreshToken: string): Promise<void> => {
  await SessionModel.deleteOne({ tokenHash: hashRefreshToken(refreshToken) });
};

export const getUser = async (id: string): Promise<PublicUser> => {
  const user = await UserModel.findById(id);
  if (!user) throw new AppError(401, 'Authentication required');
  return toPublicUser(user);
};

/** Signs out the user's other devices and keeps this one signed in. */
export const changePassword = async (
  userId: string,
  currentPassword: string,
  newPassword: string,
  refreshToken: string | undefined,
): Promise<PublicUser> => {
  const user = await UserModel.findById(userId).select('+passwordHash');
  if (!user) throw new AppError(401, 'Authentication required');
  if (!(await verifyPassword(currentPassword, user.passwordHash))) {
    throw new AppError(400, 'The current password is not right');
  }
  if (newPassword === currentPassword) {
    throw new AppError(400, 'Choose a password that is different from the current one');
  }
  user.passwordHash = await hashPassword(newPassword);
  user.mustChangePassword = false;
  await user.save();
  await SessionModel.deleteMany({
    user: user._id,
    ...(refreshToken && { tokenHash: { $ne: hashRefreshToken(refreshToken) } }),
  });
  return toPublicUser(user);
};
