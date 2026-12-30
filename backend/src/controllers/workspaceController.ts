import type { Request, Response } from 'express';
import { viewerOf } from '../middleware/viewer.js';
import { subscribe } from '../services/changeBus.js';
import { visibleChange } from '../services/visibility.js';
import { loadViewer, type Viewer } from '../services/viewerService.js';
import { loadSnapshot } from '../services/workspaceService.js';
import { ACCESS_TOKEN_TTL_MS } from '../utils/authTokens.js';

const HEARTBEAT_MS = 25_000;

/**
 * Server-sent events: a "snapshot" with everything the user may see, then a "changes" event for
 * each save. It ends when the access token would, so the browser reconnects with a fresh one.
 */
export const stream = (req: Request, res: Response): void => {
  const { userId } = viewerOf(req);
  res.set({
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-store',
    // Stops nginx from holding events back.
    'X-Accel-Buffering': 'no',
  });
  res.flushHeaders();

  const send = (event: string, data: unknown): void => {
    res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
  };

  let open = true;
  // One at a time, so events leave in the order they were saved.
  let queue: Promise<void> = Promise.resolve();
  const enqueue = (work: (viewer: Viewer) => Promise<void> | void): void => {
    queue = queue
      .then(async () => {
        if (!open) return;
        const viewer = await loadViewer(userId);
        if (!viewer || viewer.mustChangePassword) {
          res.end();
          return;
        }
        await work(viewer);
      })
      .catch((error: unknown) => {
        console.error('Live stream failed:', error);
        res.end();
      });
  };
  const sendSnapshot = async (viewer: Viewer): Promise<void> => {
    send('snapshot', await loadSnapshot(viewer));
  };

  // Listen first, so nothing saved while the snapshot loads is missed.
  const unsubscribe = subscribe((message) => {
    if (message.type === 'accessChanged') enqueue(sendSnapshot);
    else {
      enqueue((viewer) =>
        send('changes', message.changes.map((change) => visibleChange(viewer, change))),
      );
    }
  });
  enqueue(sendSnapshot);

  const heartbeat = setInterval(() => res.write(': still here\n\n'), HEARTBEAT_MS);
  const expiry = setTimeout(() => res.end(), ACCESS_TOKEN_TTL_MS);
  res.on('close', () => {
    open = false;
    clearInterval(heartbeat);
    clearTimeout(expiry);
    unsubscribe();
  });
};
