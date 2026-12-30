import type { Types } from 'mongoose';
import { CLOSED_DEAL_STAGES, type TeamId } from '../config/domain.js';
import { CalendarEventModel } from '../models/CalendarEvent.js';
import { ProjectModel, type Project } from '../models/Project.js';
import { TaskModel } from '../models/Task.js';
import { AppError } from '../utils/AppError.js';
import { withDuplicateMessage } from '../utils/mongoErrors.js';
import { withoutUndefined, type Optional } from '../utils/types.js';
import { publishAccessChanged, publishChanges } from './changeBus.js';
import { assertPeopleExist } from './personService.js';
import { canOpenProject, type Viewer } from './viewerService.js';
import { deleted, saved, type Change } from './workspaceRecords.js';

type EditableProject = Omit<Project, 'team' | 'internal' | 'sample'>;
export type ProjectInput = Optional<EditableProject> & { name: string; team: TeamId };
export type ProjectUpdate = Optional<EditableProject>;

const NAME_TAKEN = 'A project with that name already exists';
const GONE = 'This was deleted by someone else';

const dealStatus = (details: Project['details'] | undefined): Project['status'] =>
  CLOSED_DEAL_STAGES.includes(details?.stage ?? '') ? 'Completed' : 'Active';

export const createProject = async (input: ProjectInput): Promise<Change[]> => {
  const access = input.access ?? { teams: [input.team], people: [] };
  await assertPeopleExist(access.people);
  const status = input.team === 'sales' ? dealStatus(input.details) : (input.status ?? 'Active');
  const project = await withDuplicateMessage(NAME_TAKEN, () =>
    ProjectModel.create({ ...withoutUndefined(input), access, status }),
  );
  return publishChanges([saved('projects', project.toObject())]);
};

export const updateProject = async (id: Types.ObjectId, update: ProjectUpdate): Promise<Change[]> => {
  const project = await ProjectModel.findById(id);
  if (!project) throw new AppError(404, GONE);
  if (project.internal && (update.status || update.access)) {
    throw new AppError(400, 'Internal work stays open to everyone');
  }
  if (project.team === 'sales' && update.status) {
    throw new AppError(400, 'A deal completes when its stage is Won or Lost');
  }
  if (update.access) await assertPeopleExist(update.access.people);

  project.set(update);
  if (project.team === 'sales' && update.details) project.status = dealStatus(update.details);
  await withDuplicateMessage(NAME_TAKEN, () => project.save());

  const changes = publishChanges([saved('projects', project.toObject())]);
  if (update.access) publishAccessChanged();
  return changes;
};

export const deleteProject = async (id: Types.ObjectId): Promise<Change[]> => {
  const project = await ProjectModel.findById(id);
  if (!project) throw new AppError(404, GONE);
  if (project.internal) throw new AppError(400, 'Internal work cannot be deleted');
  if (await TaskModel.exists({ projectId: id })) {
    throw new AppError(409, 'This project has tasks, so mark it completed instead');
  }
  const events = await CalendarEventModel.find({ projectId: id }).select('_id').lean();
  await CalendarEventModel.updateMany({ projectId: id }, { projectId: null });
  await project.deleteOne();
  const unlinked = await CalendarEventModel.find({ _id: { $in: events.map((e) => e._id) } }).lean();
  return publishChanges([deleted('projects', id), ...unlinked.map((event) => saved('events', event))]);
};

/** The project a task or event is linked to, if this viewer may use it. */
export const requireOpenProject = async (viewer: Viewer, id: Types.ObjectId): Promise<Project> => {
  if (!canOpenProject(viewer, id.toHexString())) {
    throw new AppError(403, 'You do not have access to that project');
  }
  const project = await ProjectModel.findById(id).lean();
  if (!project) throw new AppError(400, 'That project no longer exists');
  return project;
};

/** People need somewhere to log work that belongs to no project. Safe to run any number of times. */
export const ensureInternalProject = async (): Promise<void> => {
  await ProjectModel.init();
  await ProjectModel.updateOne(
    { internal: true },
    { $setOnInsert: { name: 'General / internal work', internal: true } },
    { upsert: true },
  );
};
