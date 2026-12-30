import { Types } from 'mongoose';
import { CalendarEventModel, type CalendarEvent } from '../models/CalendarEvent.js';
import { AppError } from '../utils/AppError.js';
import { withoutUndefined, type Optional } from '../utils/types.js';
import { publishChanges } from './changeBus.js';
import { assertPeopleExist } from './personService.js';
import { requireOpenProject } from './projectService.js';
import { isVisible } from './visibility.js';
import type { Viewer } from './viewerService.js';
import { deleted, saved, type Change } from './workspaceRecords.js';

type EditableEvent = Omit<CalendarEvent, 'series' | 'createdBy' | 'sample'>;
type RequiredFields = Pick<CalendarEvent, 'team' | 'title' | 'start' | 'end'>;
export type EventInput = RequiredFields & Optional<Omit<EditableEvent, 'date' | 'cancelled'>>;
export type EventUpdate = Optional<EditableEvent>;

const assertTimes = ({ start, end }: Pick<CalendarEvent, 'start' | 'end'>): void => {
  if (end <= start) throw new AppError(400, 'The end time must be after the start time');
};

const findEvent = async (viewer: Viewer, id: Types.ObjectId) => {
  const event = await CalendarEventModel.findById(id);
  if (!event || !isVisible(viewer, saved('events', event.toObject()))) {
    throw new AppError(404, 'This was deleted by someone else');
  }
  return event;
};

/** Adds the same event on each date. Several dates form a series. */
export const createEvents = async (
  viewer: Viewer,
  input: EventInput,
  dates: string[],
): Promise<Change[]> => {
  assertTimes(input);
  await assertPeopleExist(input.who ?? []);
  if (input.projectId) await requireOpenProject(viewer, input.projectId);

  const series = dates.length > 1 ? new Types.ObjectId() : null;
  const createdBy = viewer.personId ? new Types.ObjectId(viewer.personId) : null;
  const events = await CalendarEventModel.insertMany(
    dates.map((date) => ({ ...withoutUndefined(input), date, series, createdBy })),
  );
  return publishChanges(events.map((event) => saved('events', event.toObject())));
};

export const updateEvent = async (
  viewer: Viewer,
  id: Types.ObjectId,
  update: EventUpdate,
): Promise<Change[]> => {
  const event = await findEvent(viewer, id);
  await assertPeopleExist(update.who ?? []);
  if (update.projectId && !update.projectId.equals(event.projectId ?? '')) {
    await requireOpenProject(viewer, update.projectId);
  }
  event.set(update);
  assertTimes(event);
  await event.save();
  return publishChanges([saved('events', event.toObject())]);
};

/** With `following`, later events of the same series go too. */
export const deleteEvent = async (
  viewer: Viewer,
  id: Types.ObjectId,
  following: boolean,
): Promise<Change[]> => {
  const event = await findEvent(viewer, id);
  let ids = [event._id];
  if (following && event.series) {
    const later = await CalendarEventModel.find({
      series: event.series,
      date: { $gte: event.date },
    }).lean();
    ids = later.filter((e) => isVisible(viewer, saved('events', e))).map((e) => e._id);
  }
  await CalendarEventModel.deleteMany({ _id: { $in: ids } });
  return publishChanges(ids.map((eventId) => deleted('events', eventId)));
};
