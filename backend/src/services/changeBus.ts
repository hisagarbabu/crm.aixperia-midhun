import { EventEmitter } from 'node:events';
import type { Change } from './workspaceRecords.js';

/**
 * Tells the open live streams what was saved. It works inside one backend process:
 * running several backend containers would need a shared channel such as Redis.
 */
export type BusMessage =
  | { type: 'changes'; changes: Change[] }
  /** Someone's role, team or access changed, so what each person may see is worked out again. */
  | { type: 'accessChanged' };

const emitter = new EventEmitter();
// One listener per open browser tab.
emitter.setMaxListeners(0);

export const publishChanges = (changes: Change[]): Change[] => {
  if (changes.length) emitter.emit('message', { type: 'changes', changes } satisfies BusMessage);
  return changes;
};

export const publishAccessChanged = (): void => {
  emitter.emit('message', { type: 'accessChanged' } satisfies BusMessage);
};

/** Returns a function that stops listening. */
export const subscribe = (listener: (message: BusMessage) => void): (() => void) => {
  emitter.on('message', listener);
  return () => emitter.off('message', listener);
};
