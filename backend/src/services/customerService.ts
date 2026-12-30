import type { Types } from 'mongoose';
import { CustomerModel, type ContactLogEntry, type Customer } from '../models/Customer.js';
import { AppError } from '../utils/AppError.js';
import { withDuplicateMessage } from '../utils/mongoErrors.js';
import { withoutUndefined, type Optional } from '../utils/types.js';
import { publishChanges } from './changeBus.js';
import { assertPeopleExist } from './personService.js';
import type { Viewer } from './viewerService.js';
import { deleted, saved, type Change } from './workspaceRecords.js';

type EditableCustomer = Omit<Customer, 'log' | 'renewals' | 'sample'>;
export type CustomerInput = Pick<Customer, 'name'> & Optional<EditableCustomer>;
export type CustomerUpdate = Optional<EditableCustomer>;
export type ContactNoteInput = Pick<ContactLogEntry, 'kind' | 'text'> & { followUp?: string | undefined };
export type RenewalInput = Pick<Customer, 'startDate' | 'expiryDate'> &
  Optional<Pick<Customer, 'period' | 'plan' | 'value'>>;

const NAME_TAKEN = 'A customer with that name already exists';
const GONE = 'This was deleted by someone else';
const MAX_LOG = 500;
const MAX_RENEWALS = 100;

const assertDates = ({
  status,
  startDate,
  expiryDate,
}: Optional<Pick<Customer, 'status' | 'startDate' | 'expiryDate'>>): void => {
  if (status === 'Subscribed' && (!startDate || !expiryDate)) {
    throw new AppError(400, 'A subscriber needs a start date and an expiry date');
  }
  if (startDate && expiryDate && expiryDate < startDate) {
    throw new AppError(400, 'The expiry date must be after the start date');
  }
};

export const createCustomer = async (input: CustomerInput): Promise<Change[]> => {
  assertDates(input);
  await assertPeopleExist([input.owner]);
  const customer = await withDuplicateMessage(NAME_TAKEN, () => CustomerModel.create(withoutUndefined(input)));
  return publishChanges([saved('customers', customer.toObject())]);
};

export const updateCustomer = async (id: Types.ObjectId, update: CustomerUpdate): Promise<Change[]> => {
  const customer = await CustomerModel.findById(id);
  if (!customer) throw new AppError(404, GONE);
  await assertPeopleExist([update.owner]);
  customer.set(update);
  assertDates(customer);
  await withDuplicateMessage(NAME_TAKEN, () => customer.save());
  return publishChanges([saved('customers', customer.toObject())]);
};

/** Added with $push, so two people saving at once both keep their notes. */
export const addContactNote = async (
  viewer: Viewer,
  id: Types.ObjectId,
  { kind, text, followUp }: ContactNoteInput,
): Promise<Change[]> => {
  const entry: ContactLogEntry = { at: new Date(), by: viewer.displayName, kind, text };
  const customer = await CustomerModel.findByIdAndUpdate(
    id,
    {
      $push: { log: { $each: [entry], $slice: -MAX_LOG } },
      ...(followUp !== undefined && { $set: { followUp } }),
    },
    { returnDocument: 'after', runValidators: true },
  ).lean();
  if (!customer) throw new AppError(404, GONE);
  return publishChanges([saved('customers', customer)]);
};

/** Starts the next subscription and keeps the current one in the history. */
export const renewCustomer = async (
  viewer: Viewer,
  id: Types.ObjectId,
  input: RenewalInput,
): Promise<Change[]> => {
  assertDates(input);
  const current = await CustomerModel.findById(id).lean();
  if (!current) throw new AppError(404, GONE);
  if (current.expiryDate && input.expiryDate <= current.expiryDate) {
    throw new AppError(400, 'The new expiry date must be after the current one');
  }

  const now = new Date();
  const { startDate, expiryDate, plan, value } = current;
  const past = startDate && expiryDate ? [{ startDate, expiryDate, plan, value, renewedAt: now }] : [];
  const entry: ContactLogEntry = {
    at: now,
    by: viewer.displayName,
    kind: 'Renewal',
    text: `Subscription from ${input.startDate} to ${input.expiryDate}`,
  };
  const customer = await CustomerModel.findOneAndUpdate(
    // Matches only if nobody else renewed it in the meantime.
    { _id: id, expiryDate },
    {
      $set: {
        startDate: input.startDate,
        expiryDate: input.expiryDate,
        period: input.period ?? current.period,
        plan: input.plan ?? plan,
        value: input.value === undefined ? value : input.value,
        status: 'Subscribed',
      },
      $push: {
        log: { $each: [entry], $slice: -MAX_LOG },
        renewals: { $each: past, $slice: -MAX_RENEWALS },
      },
    },
    { returnDocument: 'after', runValidators: true },
  ).lean();
  if (!customer) throw new AppError(409, 'Someone else just changed this subscription. Check it and try again');
  return publishChanges([saved('customers', customer)]);
};

export const deleteCustomer = async (id: Types.ObjectId): Promise<Change[]> => {
  const customer = await CustomerModel.findByIdAndDelete(id);
  if (!customer) throw new AppError(404, GONE);
  return publishChanges([deleted('customers', id)]);
};
