import { Schema, model } from 'mongoose';
import { TEAM_IDS, type TeamId } from '../config/domain.js';

/** Someone on the team list. They may or may not have a login (see User). */
export interface Person {
  name: string;
  team: TeamId;
  title: string;
  /** False once removed: their past work stays in the reports. */
  active: boolean;
  sample: boolean;
}

const personSchema = new Schema<Person>(
  {
    name: { type: String, required: true, trim: true },
    team: { type: String, enum: TEAM_IDS, required: true },
    title: { type: String, default: '' },
    active: { type: Boolean, default: true },
    sample: { type: Boolean, default: false },
  },
  { timestamps: true },
);

export const PersonModel = model<Person>('Person', personSchema);
