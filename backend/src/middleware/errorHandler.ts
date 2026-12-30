import type { ErrorRequestHandler, RequestHandler } from 'express';
import { AppError } from '../utils/AppError.js';

export const notFound: RequestHandler = () => {
  throw new AppError(404, 'Not found');
};

/** Errors from Express itself, e.g. malformed JSON in the request body. */
const isHttpClientError = (err: unknown): err is { status: number } =>
  err instanceof Error &&
  'status' in err &&
  typeof err.status === 'number' &&
  err.status >= 400 &&
  err.status < 500;

// Express recognises error handlers by their four parameters.
export const errorHandler: ErrorRequestHandler = (err: unknown, _req, res, next) => {
  if (res.headersSent) {
    next(err);
    return;
  }
  if (err instanceof AppError) {
    res.status(err.statusCode).json({ success: false, message: err.message });
    return;
  }
  if (isHttpClientError(err)) {
    res.status(err.status).json({ success: false, message: 'Invalid request' });
    return;
  }
  console.error(err);
  res.status(500).json({ success: false, message: 'Something went wrong' });
};
