import { TEAM_IDS, teamFeatures, type Features } from '../config/domain.js';
import { CalendarEventModel } from '../models/CalendarEvent.js';
import { CustomerModel } from '../models/Customer.js';
import { PersonModel } from '../models/Person.js';
import { ProjectModel } from '../models/Project.js';
import { TaskModel } from '../models/Task.js';
import { TeamSettingsModel } from '../models/TeamSettings.js';
import { TicketModel } from '../models/Ticket.js';
import { visibleChange } from './visibility.js';
import type { Viewer } from './viewerService.js';
import { saved, type Change, type Collection } from './workspaceRecords.js';

export interface Snapshot {
  viewer: { isAdmin: boolean; personId: string; displayName: string; features: Readonly<Features> };
  records: Record<Collection, NonNullable<Change['data']>[]>;
}

/** Everything this viewer may see. */
export const loadSnapshot = async (viewer: Viewer): Promise<Snapshot> => {
  const { features, isAdmin } = viewer;
  const [people, projects, tasks, tickets, events, customers, settings] = await Promise.all([
    PersonModel.find().lean(),
    ProjectModel.find().lean(),
    TaskModel.find().lean(),
    features.queries ? TicketModel.find().lean() : [],
    features.calendar ? CalendarEventModel.find().lean() : [],
    features.crm ? CustomerModel.find().lean() : [],
    isAdmin ? TeamSettingsModel.find().lean() : [],
  ]);

  const show = (changes: Change[]) =>
    changes.map((change) => visibleChange(viewer, change).data).filter((data) => data !== null);

  return {
    viewer: { isAdmin, personId: viewer.personId, displayName: viewer.displayName, features },
    records: {
      people: show(people.map((doc) => saved('people', doc))),
      projects: show(projects.map((doc) => saved('projects', doc))),
      tasks: show(tasks.map((doc) => saved('tasks', doc))),
      tickets: show(tickets.map((doc) => saved('tickets', doc))),
      events: show(events.map((doc) => saved('events', doc))),
      customers: show(customers.map((doc) => saved('customers', doc))),
      settings: isAdmin
        ? TEAM_IDS.map((team) => ({
            id: team,
            features: teamFeatures(team, settings.find((s) => s.team === team)?.features),
          }))
        : [],
    },
  };
};
