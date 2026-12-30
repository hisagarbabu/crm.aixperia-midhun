import { Schema, model, type Types } from 'mongoose';
import { PRIORITIES, TASK_STATUSES, TEAM_IDS, type Priority, type TeamId } from '../config/domain.js';

export interface Task {
  personId: Types.ObjectId;
  /** The person's team when the task was logged. */
  team: TeamId;
  title: string;
  projectId: Types.ObjectId;
  /** Names are copied, so the task still reads well if the project changes or is hidden. */
  projectName: string;
  stageId: string;
  stageName: string;
  date: string;
  due: string;
  start: string;
  end: string;
  /** Worked out from start and end. */
  hours: number;
  priority: Priority;
  status: (typeof TASK_STATUSES)[number];
  /** Set by the server when the status becomes Done. */
  doneOn: string;
  note: string;
  sample: boolean;
}

const taskSchema = new Schema<Task>(
  {
    personId: { type: Schema.Types.ObjectId, ref: 'Person', required: true, index: true },
    team: { type: String, enum: TEAM_IDS, required: true },
    title: { type: String, required: true, trim: true },
    projectId: { type: Schema.Types.ObjectId, ref: 'Project', required: true, index: true },
    projectName: { type: String, required: true },
    stageId: { type: String, default: '' },
    stageName: { type: String, default: '' },
    date: { type: String, required: true },
    due: { type: String, default: '' },
    start: { type: String, required: true },
    end: { type: String, required: true },
    hours: { type: Number, required: true },
    priority: { type: String, enum: PRIORITIES, default: 'Medium' },
    status: { type: String, enum: TASK_STATUSES, default: 'In progress' },
    doneOn: { type: String, default: '' },
    note: { type: String, default: '' },
    sample: { type: Boolean, default: false },
  },
  { timestamps: true },
);

export const TaskModel = model<Task>('Task', taskSchema);
