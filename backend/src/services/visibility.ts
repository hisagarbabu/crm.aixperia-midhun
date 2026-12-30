import { canOpenProject, type Viewer } from './viewerService.js';
import type { Change, WorkspaceRecords } from './workspaceRecords.js';

const visibleProject = (
  viewer: Viewer,
  project: WorkspaceRecords['projects'],
): WorkspaceRecords['projects'] | null => {
  if (!canOpenProject(viewer, project.id)) return null;
  const shown = { ...project, access: { teams: [], people: [] } };
  if (viewer.features.projects || viewer.features.dashboard) return shown;
  // Forms on other tabs still need the name and stages to choose from.
  return { ...shown, manager: '', startDate: '', deliveryDate: '', daysOff: '', details: {} };
};

const visibleData = (viewer: Viewer, change: Change): Change['data'] => {
  const { features, personId } = viewer;
  if (!change.data || viewer.isAdmin) return change.data;
  switch (change.collection) {
    case 'people':
      return features.team ? change.data : { ...change.data, title: '' };
    case 'projects':
      return visibleProject(viewer, change.data);
    case 'tasks': {
      const task = change.data;
      const inOpenProject =
        (features.dashboard || features.projects) && canOpenProject(viewer, task.projectId);
      return task.personId === personId || inOpenProject ? task : null;
    }
    case 'tickets':
      return features.queries ? change.data : null;
    case 'customers':
      return features.crm ? change.data : null;
    case 'events': {
      const event = change.data;
      const open =
        !event.projectId || event.who.includes(personId) || canOpenProject(viewer, event.projectId);
      return features.calendar && open ? event : null;
    }
    // Only admins see the switches. Members get their own team's features with the snapshot.
    case 'settings':
      return null;
  }
};

/** The change as this viewer may see it. A hidden record looks like a deleted one. */
export const visibleChange = (viewer: Viewer, change: Change): Change =>
  ({ ...change, data: visibleData(viewer, change) }) as Change;

export const isVisible = (viewer: Viewer, change: Change): boolean =>
  visibleData(viewer, change) !== null;
