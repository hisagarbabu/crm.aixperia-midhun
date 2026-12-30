import type { Request, RequestHandler } from 'express';
import type { FeatureId } from '../config/domain.js';
import { assertFeature, loadViewer, type Viewer } from '../services/viewerService.js';
import { AppError } from '../utils/AppError.js';

declare global {
  namespace Express {
    interface Request {
      viewer?: Viewer;
    }
  }
}

/** Use after authenticate. Adds what the user may see, and gives authorize() their current role. */
export const withViewer: RequestHandler = async (req, _res, next) => {
  const viewer = req.user && (await loadViewer(req.user.id));
  if (!viewer) throw new AppError(401, 'Authentication required');
  if (viewer.mustChangePassword) throw new AppError(403, 'Choose your own password first');
  req.user = { id: viewer.userId, role: viewer.role };
  req.viewer = viewer;
  next();
};

export const viewerOf = (req: Request<any, any, any, any>): Viewer => {
  if (!req.viewer) throw new AppError(401, 'Authentication required');
  return req.viewer;
};

/** Blocks a team that has this tab switched off. */
export const requireFeature =
  (feature: FeatureId): RequestHandler =>
  (req, _res, next) => {
    assertFeature(viewerOf(req), feature);
    next();
  };
