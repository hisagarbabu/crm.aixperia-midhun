import { AppError } from './AppError.js';

export const isDuplicateKeyError = (error: unknown): boolean =>
  error instanceof Error && 'code' in error && error.code === 11000;

/** Runs a write and turns a broken unique index into a message for the user. */
export const withDuplicateMessage = async <T>(message: string, write: () => Promise<T>): Promise<T> => {
  try {
    return await write();
  } catch (error) {
    if (isDuplicateKeyError(error)) throw new AppError(409, message);
    throw error;
  }
};
