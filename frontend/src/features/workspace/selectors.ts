import { createSelector } from '@reduxjs/toolkit'
import type { RootState } from '../../app/store'
import type { CalendarEvent, Scope, Task } from './types'

const selectRecords = (state: RootState) => state.workspace.records
const selectViewer = (state: RootState) => state.workspace.viewer

/** Everything the pages need, for the chosen team. Worked out once and shared by all components. */
export const selectWorkspace = createSelector(
  [selectRecords, selectViewer, (_state: RootState, scope: Scope) => scope],
  (records, viewer, scope) => {
    if (!viewer) return null
    const { people, projects } = records
    const activePeople = Object.values(people)
      .filter((p) => p.active)
      .sort((a, b) => (a.team + a.name).localeCompare(b.team + b.name))
    const inScope = (team: string) => !scope || team === scope

    return {
      ...records,
      scope,
      isAdmin: viewer.isAdmin,
      /** The signed-in user on the team list, or '' for an admin who is not on it. */
      me: viewer.personId,
      displayName: viewer.displayName,
      features: viewer.features,
      taskList: Object.values(records.tasks),
      ticketList: Object.values(records.tickets),
      eventList: Object.values(records.events),
      customerList: Object.values(records.customers),
      projectList: Object.values(projects).sort((a, b) => a.name.localeCompare(b.name)),
      activePeople,
      /** Active people in the chosen team. */
      teamPeople: activePeople.filter((p) => inScope(p.team)),
      hasSample: Object.values(records).some((byId) => Object.values(byId).some((r) => r.sample)),
      inScope,
      personName: (id: string, none = 'Unknown'): string => people[id]?.name || none,
      projectName: (task: Task): string =>
        projects[task.projectId]?.name || task.projectName || 'No project',
      teamOf: (task: Task) => people[task.personId]?.team ?? task.team,
      eventInScope: (event: CalendarEvent): boolean =>
        inScope(event.team) || event.who.some((id) => people[id]?.team === scope),
    }
  },
)

export type Workspace = NonNullable<ReturnType<typeof selectWorkspace>>
