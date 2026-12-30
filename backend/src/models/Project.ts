import { Schema, model, type Types } from 'mongoose';
import { PROJECT_STATUSES, STAGE_OWNERS, STAGE_STATUSES, TEAM_IDS, type TeamId } from '../config/domain.js';
import type { Optional } from '../utils/types.js';

export interface Stage {
  /** Unique within the project. Tasks refer to it. */
  id: string;
  stage: string;
  by: (typeof STAGE_OWNERS)[number];
  start: string;
  end: string;
  /** Working days. */
  days: number;
  status: (typeof STAGE_STATUSES)[number];
}

/** Fields that only some teams use. */
export type ProjectDetails = Optional<{
  stage: string;
  value: number | null;
  source: string;
  mode: string;
  people: number | null;
  passed: number | null;
  sessions: number | null;
  type: string;
  release: string;
  bugs: number | null;
  phase: string;
  users: number | null;
  modules: string;
}>;

export interface ProjectAccess {
  teams: TeamId[];
  people: Types.ObjectId[];
}

export interface Project {
  name: string;
  /** Empty only for the internal project. */
  team: TeamId | '';
  client: string;
  manager: string;
  startDate: string;
  deliveryDate: string;
  daysOff: string;
  status: (typeof PROJECT_STATUSES)[number];
  details: ProjectDetails;
  schedule: Stage[];
  /** Who can see it, besides admins. */
  access: ProjectAccess;
  /** The one project for work that belongs to no team. Everyone can see it. */
  internal: boolean;
  sample: boolean;
}

const stageSchema = new Schema<Stage>(
  {
    id: { type: String, required: true },
    stage: { type: String, required: true },
    by: { type: String, enum: STAGE_OWNERS, default: 'inhouse' },
    start: { type: String, required: true },
    end: { type: String, required: true },
    days: { type: Number, required: true },
    status: { type: String, enum: STAGE_STATUSES, default: 'Not started' },
  },
  { _id: false, id: false },
);

const detailsSchema = new Schema<ProjectDetails>(
  {
    stage: String,
    value: Number,
    source: String,
    mode: String,
    people: Number,
    passed: Number,
    sessions: Number,
    type: { type: String },
    release: String,
    bugs: Number,
    phase: String,
    users: Number,
    modules: String,
  },
  { _id: false },
);

const projectSchema = new Schema<Project>(
  {
    name: { type: String, required: true, trim: true },
    team: { type: String, enum: [...TEAM_IDS, ''], default: '' },
    client: { type: String, default: '' },
    manager: { type: String, default: '' },
    startDate: { type: String, default: '' },
    deliveryDate: { type: String, default: '' },
    daysOff: { type: String, default: '' },
    status: { type: String, enum: PROJECT_STATUSES, default: 'Active' },
    details: { type: detailsSchema, default: () => ({}) },
    schedule: { type: [stageSchema], default: [] },
    access: {
      teams: { type: [{ type: String, enum: TEAM_IDS }], default: [] },
      people: { type: [Schema.Types.ObjectId], ref: 'Person', default: [] },
    },
    internal: { type: Boolean, default: false },
    sample: { type: Boolean, default: false },
  },
  // Without minimize: false, an empty details object would not be stored.
  { timestamps: true, minimize: false },
);

// Names are unique whatever their capitals.
projectSchema.index({ name: 1 }, { unique: true, collation: { locale: 'en', strength: 2 } });
projectSchema.index({ internal: 1 }, { unique: true, partialFilterExpression: { internal: true } });

export const ProjectModel = model<Project>('Project', projectSchema);
