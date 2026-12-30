import { Types } from 'mongoose';
import { PersonModel, type Person } from '../models/Person.js';
import { SessionModel } from '../models/Session.js';
import { UserModel } from '../models/User.js';
import { AppError } from '../utils/AppError.js';
import { publishAccessChanged, publishChanges } from './changeBus.js';
import type { Viewer } from './viewerService.js';
import { saved, type Change } from './workspaceRecords.js';

export type PersonInput = Pick<Person, 'name' | 'team'> & Partial<Pick<Person, 'title'>>;

export const createPerson = async (input: PersonInput): Promise<Change[]> => {
  const person = await PersonModel.create(input);
  return publishChanges([saved('people', person.toObject())]);
};

/** Closes their login too. The person is kept, because past work still refers to them. */
export const removePerson = async (viewer: Viewer, id: Types.ObjectId): Promise<Change[]> => {
  if (viewer.personId === id.toHexString()) throw new AppError(400, 'You cannot remove yourself');
  const user = await UserModel.findOne({ personId: id });
  if (user?.role === 'superadmin') throw new AppError(403, 'The superadmin cannot be removed');

  const person = await PersonModel.findByIdAndUpdate(id, { active: false }, { returnDocument: 'after' }).lean();
  if (!person) throw new AppError(404, 'This was deleted by someone else');
  if (user) {
    await user.deleteOne();
    await SessionModel.deleteMany({ user: user._id });
  }
  const changes = publishChanges([saved('people', person)]);
  // Ends the live stream of the person who was removed.
  if (user) publishAccessChanged();
  return changes;
};

/** For any field that refers to people: each must be on the team list. */
export const assertPeopleExist = async (
  ids: readonly (Types.ObjectId | null | undefined)[],
): Promise<void> => {
  const wanted = [...new Set(ids.filter((id) => id != null).map((id) => id.toHexString()))];
  if (!wanted.length) return;
  const found = await PersonModel.countDocuments({ _id: { $in: wanted } });
  if (found !== wanted.length) throw new AppError(400, 'That person is not on the team list');
};
