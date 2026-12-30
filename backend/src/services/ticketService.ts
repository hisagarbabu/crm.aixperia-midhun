import type { Types } from 'mongoose';
import { RESOLVE_DAYS } from '../config/domain.js';
import { CounterModel } from '../models/Counter.js';
import { TicketModel, type Ticket } from '../models/Ticket.js';
import { AppError } from '../utils/AppError.js';
import { addDays, addWorkdays, today } from '../utils/dates.js';
import { withoutUndefined, type Optional } from '../utils/types.js';
import { publishChanges } from './changeBus.js';
import { assertPeopleExist } from './personService.js';
import type { Viewer } from './viewerService.js';
import { deleted, saved, type Change } from './workspaceRecords.js';

type EditableTicket = Omit<Ticket, 'no' | 'date' | 'resolvedOn' | 'loggedBy' | 'sample'>;
export type TicketInput = Pick<Ticket, 'subscriber' | 'title' | 'team'> & Optional<EditableTicket>;
export type TicketUpdate = Optional<EditableTicket>;

const GONE = 'This was deleted by someone else';

const nextTicketNo = async (): Promise<string> => {
  const counter = await CounterModel.findOneAndUpdate(
    { name: 'ticket' },
    { $inc: { value: 1 } },
    { upsert: true, returnDocument: 'after' },
  ).lean();
  return `Q-${String(counter?.value).padStart(4, '0')}`;
};

export const createTicket = async (viewer: Viewer, input: TicketInput): Promise<Change[]> => {
  await assertPeopleExist([input.personId]);
  const date = today();
  const ticket = await TicketModel.create({
    ...withoutUndefined(input),
    no: await nextTicketNo(),
    date,
    due: input.due || addWorkdays(addDays(date, 1), RESOLVE_DAYS[input.priority ?? 'Medium']),
    resolvedOn: input.status === 'Resolved' ? date : '',
    loggedBy: viewer.personId || null,
  });
  return publishChanges([saved('tickets', ticket.toObject())]);
};

export const updateTicket = async (id: Types.ObjectId, update: TicketUpdate): Promise<Change[]> => {
  const ticket = await TicketModel.findById(id);
  if (!ticket) throw new AppError(404, GONE);
  await assertPeopleExist([update.personId]);

  const wasResolved = ticket.status === 'Resolved';
  // Someone from the old team should not stay assigned after a handover.
  const movedTeam = update.team !== undefined && update.team !== ticket.team;
  ticket.set(update);
  if (movedTeam && update.personId === undefined) ticket.personId = null;
  const isResolved = ticket.status === 'Resolved';
  if (isResolved !== wasResolved) ticket.resolvedOn = isResolved ? today() : '';
  await ticket.save();
  return publishChanges([saved('tickets', ticket.toObject())]);
};

export const deleteTicket = async (id: Types.ObjectId): Promise<Change[]> => {
  const ticket = await TicketModel.findByIdAndDelete(id);
  if (!ticket) throw new AppError(404, GONE);
  return publishChanges([deleted('tickets', id)]);
};
