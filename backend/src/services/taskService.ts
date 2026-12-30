import type { Types } from 'mongoose';
import { PersonModel } from '../models/Person.js';
import { TaskModel, type Task } from '../models/Task.js';
import { AppError } from '../utils/AppError.js';
import { hoursBetween, today } from '../utils/dates.js';
import { withoutUndefined, type Optional } from '../utils/types.js';
import { publishChanges } from './changeBus.js';
import { requireOpenProject } from './projectService.js';
import type { Viewer } from './viewerService.js';
import { deleted, saved, type Change } from './workspaceRecords.js';

type EditableTask = Pick<
  Task,
  'title' | 'date' | 'due' | 'start' | 'end' | 'priority' | 'status' | 'note'
>;
export type TaskInput = Pick<Task, 'personId' | 'projectId' | 'title' | 'date' | 'start' | 'end'> &
  Optional<EditableTask & Pick<Task, 'stageId'>>;
export type TaskUpdate = Optional<EditableTask>;

const assertOwn = (viewer: Viewer, personId: Types.ObjectId): void => {
  if (!viewer.isAdmin && viewer.personId !== personId.toHexString()) {
    throw new AppError(403, 'You can only change your own tasks');
  }
};

const findTask = async (viewer: Viewer, id: Types.ObjectId) => {
  const task = await TaskModel.findById(id);
  if (!task) throw new AppError(404, 'This was deleted by someone else');
  assertOwn(viewer, task.personId);
  return task;
};

export const createTask = async (viewer: Viewer, input: TaskInput): Promise<Change[]> => {
  assertOwn(viewer, input.personId);
  const person = await PersonModel.findOne({ _id: input.personId, active: true }).lean();
  if (!person) throw new AppError(400, 'That person is not on the team list');
  const project = await requireOpenProject(viewer, input.projectId);
  const stage = project.schedule.find((s) => s.id === input.stageId);

  const task = await TaskModel.create({
    ...withoutUndefined(input),
    team: person.team,
    projectName: project.name,
    stageId: stage?.id ?? '',
    stageName: stage?.stage ?? '',
    hours: hoursBetween(input.start, input.end),
    doneOn: input.status === 'Done' ? today() : '',
  });
  return publishChanges([saved('tasks', task.toObject())]);
};

export const updateTask = async (
  viewer: Viewer,
  id: Types.ObjectId,
  update: TaskUpdate,
): Promise<Change[]> => {
  const task = await findTask(viewer, id);
  const wasDone = task.status === 'Done';
  task.set(update);
  if (update.start || update.end) task.hours = hoursBetween(task.start, task.end);
  const isDone = task.status === 'Done';
  if (isDone !== wasDone) task.doneOn = isDone ? today() : '';
  await task.save();
  return publishChanges([saved('tasks', task.toObject())]);
};

export const deleteTask = async (viewer: Viewer, id: Types.ObjectId): Promise<Change[]> => {
  const task = await findTask(viewer, id);
  await task.deleteOne();
  return publishChanges([deleted('tasks', id)]);
};
