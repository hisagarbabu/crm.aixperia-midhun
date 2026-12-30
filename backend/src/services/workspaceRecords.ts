import type { Types } from 'mongoose';
import type { Features } from '../config/domain.js';
import type { CalendarEvent } from '../models/CalendarEvent.js';
import type { Customer } from '../models/Customer.js';
import type { Person } from '../models/Person.js';
import type { Project } from '../models/Project.js';
import type { Task } from '../models/Task.js';
import type { Ticket } from '../models/Ticket.js';
import { serialize, type Serialized } from '../utils/serialize.js';

interface Stored {
  people: Person;
  projects: Project;
  tasks: Task;
  tickets: Ticket;
  events: CalendarEvent;
  customers: Customer;
}

/** The records the browser works with, by collection. */
export type WorkspaceRecords = {
  [C in keyof Stored]: Serialized<Stored[C]> & { id: string };
} & {
  /** One per team, with the team as its id. */
  settings: { id: string; features: Features };
};
export type Collection = keyof WorkspaceRecords;

/** A saved record, or null when it was deleted or is hidden from the viewer. */
export type Change = {
  [C in Collection]: { collection: C; id: string; data: WorkspaceRecords[C] | null };
}[Collection];

export const saved = <C extends keyof Stored>(
  collection: C,
  plain: Stored[C] & { _id: Types.ObjectId },
): Change =>
  ({ collection, id: plain._id.toHexString(), data: serialize<Stored[C]>(plain) }) as unknown as Change;

export const deleted = (collection: Collection, id: Types.ObjectId | string): Change => ({
  collection,
  id: id.toString(),
  data: null,
});
