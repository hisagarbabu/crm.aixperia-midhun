import { Types } from 'mongoose';
import type { TeamId } from '../config/domain.js';
import { CalendarEventModel } from '../models/CalendarEvent.js';
import { CustomerModel } from '../models/Customer.js';
import { PersonModel } from '../models/Person.js';
import { ProjectModel, type ProjectDetails, type Stage } from '../models/Project.js';
import { SessionModel } from '../models/Session.js';
import { TaskModel } from '../models/Task.js';
import { TicketModel } from '../models/Ticket.js';
import { UserModel } from '../models/User.js';
import { addDays, addWorkdays, nextWorkday, today } from '../utils/dates.js';
import { publishAccessChanged } from './changeBus.js';

// Made-up records to look around with. All are marked sample, so an admin can remove them at once.
const PEOPLE: [name: string, team: TeamId, title: string][] = [
  ['Asha', 'sales', 'Sales manager'],
  ['Nikhil', 'sales', 'Sales executive'],
  ['Divya', 'training', 'Lead trainer'],
  ['Manu', 'training', 'Trainer'],
  ['Kiran', 'dev', 'Senior developer'],
  ['Sana', 'dev', 'Developer'],
  ['Rohit', 'impl', 'Implementation lead'],
  ['Leena', 'impl', 'Implementation consultant'],
];

/** Stages follow each other: [name, working days, done by the client]. */
const STAGES: Record<TeamId, [stage: string, days: number, outside?: boolean][]> = {
  sales: [['Discovery call', 1], ['Requirement gathering', 2], ['Product demo', 1], ['Proposal review', 4, true], ['Negotiation', 3], ['Advance payment', 2, true]],
  training: [['Training needs analysis', 2], ['Curriculum and agenda', 3], ['Slides and exercises', 5], ['Training sessions', 5], ['Hands-on practice', 4, true], ['Certificates and report', 1]],
  dev: [['Requirements and scope', 3], ['UI and UX design', 4], ['Development sprint 1', 10], ['Development sprint 2', 10], ['QA testing', 5], ['User acceptance', 3, true], ['Production release', 1]],
  impl: [['Kick-off meeting', 1], ['Process study', 4], ['Client data collection', 5, true], ['Configuration', 6], ['User acceptance testing', 4, true], ['Go-live', 1]],
};

const PROJECTS: [team: TeamId, name: string, client: string, startedAgo: number, done: boolean, details: ProjectDetails][] = [
  ['sales', 'Annual licence, Client A', 'Client A', 10, false, { stage: 'Proposal sent', value: 850000, source: 'Referral' }],
  ['sales', 'Multi-branch rollout, Client B', 'Client B', 40, true, { stage: 'Won', value: 1800000, source: 'Website' }],
  ['training', 'New user batch, Client C', 'Client C', 18, false, { mode: 'Hybrid', people: 24, sessions: 5 }],
  ['training', 'Admin refresher, Client D', 'Client D', 45, true, { mode: 'Online', people: 12, passed: 11, sessions: 3 }],
  ['dev', 'Reports module 2.0', '', 30, false, { type: 'New feature', release: '2.0', bugs: 7 }],
  ['dev', 'Accounting integration', '', 9, false, { type: 'Integration', release: '1.4', bugs: 3 }],
  ['impl', 'Client B rollout', 'Client B', 12, false, { phase: 'Process study', users: 60, modules: 'CRM, Billing' }],
  ['impl', 'Client E go-live', 'Client E', 20, false, { phase: 'UAT', users: 35, modules: 'Inventory' }],
];

const TASK_TITLES: Record<TeamId, string[]> = {
  sales: ['Lead follow-up call', 'Discovery meeting', 'Product demo', 'Proposal prepared'],
  training: ['Training needs call', 'Prepare slides and exercises', 'Conduct session', 'Collect feedback'],
  dev: ['Feature development', 'Bug fixing', 'Code review', 'Testing'],
  impl: ['Kick-off meeting', 'Process study', 'Configuration', 'Data migration'],
};

const sampleSchedule = (team: TeamId, startDate: string, completed: boolean): Stage[] => {
  const now = today();
  let next = nextWorkday(startDate);
  return STAGES[team].map(([stage, days, outside], i) => {
    const start = next;
    const end = addWorkdays(start, days);
    next = nextWorkday(addDays(end, 1));
    const status = completed || end < now ? 'Done' : start <= now ? 'In progress' : 'Not started';
    return { id: `st${i + 1}`, stage, by: outside ? 'outside' : 'inhouse', start, end, days, status };
  });
};

/** Returns false when there is sample data already. */
export const addSampleData = async (): Promise<boolean> => {
  if (await PersonModel.exists({ sample: true })) return false;
  const now = today();
  const ago = (days: number): string => addDays(now, -days);
  const sample = true;

  const people = PEOPLE.map(([name, team, title]) => ({
    _id: new Types.ObjectId(),
    name: `${name} (sample)`,
    team,
    title,
    sample,
  }));
  const personId = (index: number): Types.ObjectId | null => people[index]?._id ?? null;

  const projects = PROJECTS.map(([team, name, client, startedAgo, done, details]) => {
    const startDate = nextWorkday(ago(startedAgo));
    const schedule = sampleSchedule(team, startDate, done);
    return {
      _id: new Types.ObjectId(),
      team,
      name,
      client,
      details,
      startDate,
      schedule,
      deliveryDate: addWorkdays(schedule.at(-1)?.end ?? startDate, 3),
      status: done ? ('Completed' as const) : ('Active' as const),
      access: { teams: [team], people: [] },
      sample,
    };
  });

  const tasks = people.flatMap((person, i) =>
    [1, 5, 10, 17].map((daysAgo, j) => {
      const own = projects.filter((project) => project.team === person.team);
      const project = own[j % own.length]!;
      const date = ago(daysAgo + (i % 3));
      const hours = [2, 3, 1.5, 4][(i + j) % 4]!;
      const done = j > 0;
      return {
        personId: person._id,
        team: person.team,
        projectId: project._id,
        projectName: project.name,
        title: TASK_TITLES[person.team][(i + j) % 4]!,
        date,
        start: '10:00',
        end: `${10 + Math.floor(hours)}:${hours % 1 ? '30' : '00'}`,
        hours,
        due: addDays(date, i % 3 ? 3 : 0),
        priority: (['High', 'Medium', 'Low', 'Medium'] as const)[(i + j) % 4]!,
        status: done ? ('Done' as const) : i === 5 ? ('Blocked' as const) : ('In progress' as const),
        doneOn: done ? addDays(date, 1) : '',
        sample,
      };
    }),
  );

  const customers = (
    [
      ['Client B', 'Subscribed', 'Enterprise', 60, 1800000, 353, 0],
      ['Client C', 'Subscribed', 'Standard', 24, 240000, 100, 1],
      ['Client D', 'Subscribed', 'Standard', 12, 120000, 370, 0],
      ['Client E', 'Subscribed', 'Professional', 35, 420000, 340, 1],
      ['Client A', 'Prospect', '', null, 850000, null, 0],
    ] as const
  ).map(([name, status, plan, users, value, startedAgo, owner], i) => ({
    name,
    status,
    plan,
    users,
    value,
    startDate: startedAgo === null ? '' : ago(startedAgo),
    expiryDate: startedAgo === null ? '' : addDays(ago(startedAgo), 364),
    contact: `Contact ${i + 1}`,
    phone: `+91 555 010 000${i}`,
    email: `contact${i + 1}@example.com`,
    owner: personId(owner),
    followUp: i === 3 ? now : '',
    log: [{ at: new Date(), by: 'Sample', kind: 'Call' as const, text: 'Introduced the plan and shared the price list.' }],
    sample,
  }));

  const tickets = (
    [
      ['Client B', 'Invoice shows the wrong plan', 'Billing or subscription', 'Email', 'sales', 1, 'High', 5, 4, 'In progress'],
      ['Client C', 'Two trainees cannot log in', 'Login or access', 'WhatsApp', 'training', 3, 'High', 1, -1, 'Open'],
      ['Client D', 'Stock report total does not match', 'Technical issue', 'Phone', 'dev', 4, 'Medium', 2, -2, 'Waiting on subscriber'],
      ['Client E', 'How to import opening stock', 'How-to question', 'Phone', 'impl', -1, 'Medium', 0, -3, 'Open'],
      ['Client E', 'Add a second admin user', 'Login or access', 'Email', 'impl', 7, 'Low', 9, 4, 'Resolved'],
    ] as const
  ).map(([subscriber, title, category, via, team, person, priority, raisedAgo, dueAgo, status], i) => ({
    no: `S-${i + 1}`,
    subscriber,
    title,
    category,
    via,
    team,
    personId: personId(person),
    priority,
    status,
    date: ago(raisedAgo),
    due: ago(dueAgo),
    ...(status === 'Resolved' && {
      resolvedOn: ago(raisedAgo - 2),
      resolution: 'Second admin created and access confirmed on a call.',
    }),
    sample,
  }));

  const events = (
    [
      ['Meeting', 'sales', 'Weekly sales review', 1, '10:00', '10:45', [0, 1], -1, 'Meeting room'],
      ['Training', 'training', 'New users, session 4', 2, '11:00', '13:00', [2, 3], 2, 'Online'],
      ['Meeting', 'dev', 'Sprint planning, Reports 2.0', 3, '09:30', '10:30', [4, 5], 4, ''],
      ['Meeting', 'impl', 'Testing check-in with Client E', 3, '15:00', '15:45', [7, 4], 7, 'Phone'],
      ['Training', 'impl', 'Key user training, Client B', 8, '10:00', '12:30', [6, 2], 6, 'Client office'],
    ] as const
  ).map(([type, team, title, inDays, start, end, who, project, place]) => ({
    type,
    team,
    title,
    start,
    end,
    place,
    date: nextWorkday(addDays(now, inDays)),
    who: who.map(personId).filter((id) => id !== null),
    projectId: projects[project]?._id ?? null,
    sample,
  }));

  // Names must not clash with real records, so these two go first and nothing is added if they fail.
  await ProjectModel.insertMany(projects);
  try {
    await CustomerModel.insertMany(customers);
  } catch (error) {
    await ProjectModel.deleteMany({ sample: true });
    await CustomerModel.deleteMany({ sample: true });
    throw error;
  }
  await PersonModel.insertMany(people);
  await TaskModel.insertMany(tasks);
  await TicketModel.insertMany(tickets);
  await CalendarEventModel.insertMany(events);
  return true;
};

/** Returns how many records were removed. Logins given to sample people go too. */
export const removeSampleData = async (): Promise<number> => {
  const people = await PersonModel.find({ sample: true }).select('_id').lean();
  const users = await UserModel.find({ personId: { $in: people.map((p) => p._id) } }).select('_id').lean();
  const userIds = users.map((user) => user._id);
  await UserModel.deleteMany({ _id: { $in: userIds } });
  await SessionModel.deleteMany({ user: { $in: userIds } });

  const results = await Promise.all([
    PersonModel.deleteMany({ sample: true }),
    ProjectModel.deleteMany({ sample: true }),
    TaskModel.deleteMany({ sample: true }),
    TicketModel.deleteMany({ sample: true }),
    CalendarEventModel.deleteMany({ sample: true }),
    CustomerModel.deleteMany({ sample: true }),
  ]);
  publishAccessChanged();
  return results.reduce((total, { deletedCount }) => total + deletedCount, 0);
};
