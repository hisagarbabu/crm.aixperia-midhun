import { Schema, model, type Types } from 'mongoose';
import { PRIORITIES, TEAM_IDS, TICKET_STATUSES, type Priority, type TeamId } from '../config/domain.js';

/** A query from a subscriber. */
export interface Ticket {
  /** Given out by the server, e.g. Q-0001. */
  no: string;
  subscriber: string;
  title: string;
  details: string;
  category: string;
  via: string;
  team: TeamId;
  personId: Types.ObjectId | null;
  priority: Priority;
  date: string;
  due: string;
  status: (typeof TICKET_STATUSES)[number];
  resolution: string;
  /** Set by the server when the status becomes Resolved. */
  resolvedOn: string;
  loggedBy: Types.ObjectId | null;
  sample: boolean;
}

const ticketSchema = new Schema<Ticket>(
  {
    no: { type: String, required: true, unique: true },
    subscriber: { type: String, required: true, trim: true },
    title: { type: String, required: true, trim: true },
    details: { type: String, default: '' },
    category: { type: String, default: '' },
    via: { type: String, default: '' },
    team: { type: String, enum: TEAM_IDS, required: true },
    personId: { type: Schema.Types.ObjectId, ref: 'Person', default: null },
    priority: { type: String, enum: PRIORITIES, default: 'Medium' },
    date: { type: String, required: true },
    due: { type: String, default: '' },
    status: { type: String, enum: TICKET_STATUSES, default: 'Open' },
    resolution: { type: String, default: '' },
    resolvedOn: { type: String, default: '' },
    loggedBy: { type: Schema.Types.ObjectId, ref: 'Person', default: null },
    sample: { type: Boolean, default: false },
  },
  { timestamps: true },
);

export const TicketModel = model<Ticket>('Ticket', ticketSchema);
