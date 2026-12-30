import { Schema, model, type Types } from 'mongoose';
import { EVENT_TYPES, TEAM_IDS, type TeamId } from '../config/domain.js';

export interface CalendarEvent {
  type: (typeof EVENT_TYPES)[number];
  team: TeamId;
  title: string;
  date: string;
  start: string;
  end: string;
  who: Types.ObjectId[];
  projectId: Types.ObjectId | null;
  client: string;
  place: string;
  note: string;
  /** Shared by the events of one repeat. */
  series: Types.ObjectId | null;
  cancelled: boolean;
  createdBy: Types.ObjectId | null;
  sample: boolean;
}

const calendarEventSchema = new Schema<CalendarEvent>(
  {
    type: { type: String, enum: EVENT_TYPES, default: 'Meeting' },
    team: { type: String, enum: TEAM_IDS, required: true },
    title: { type: String, required: true, trim: true },
    date: { type: String, required: true },
    start: { type: String, required: true },
    end: { type: String, required: true },
    who: { type: [Schema.Types.ObjectId], ref: 'Person', default: [] },
    projectId: { type: Schema.Types.ObjectId, ref: 'Project', default: null, index: true },
    client: { type: String, default: '' },
    place: { type: String, default: '' },
    note: { type: String, default: '' },
    series: { type: Schema.Types.ObjectId, default: null, index: true },
    cancelled: { type: Boolean, default: false },
    createdBy: { type: Schema.Types.ObjectId, ref: 'Person', default: null },
    sample: { type: Boolean, default: false },
  },
  { timestamps: true },
);

export const CalendarEventModel = model<CalendarEvent>('CalendarEvent', calendarEventSchema);
