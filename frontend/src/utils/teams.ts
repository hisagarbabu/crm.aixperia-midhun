// Everything that differs between teams: common tasks, project fields and standard schedules.
// A new key in `fields` also has to be added to the project model and schema in the backend.
import type { Project, Scope, Stage, TeamId } from '../features/workspace/types'
import { addDays, addWorkdays, nextWorkday, today, type Holidays } from './dates'
import { sum } from './work'

export const percent = (n: number): string => `${Math.round(n * 100)}%`

export const rupees = (amount: number | ''): string => {
  const n = Number(amount)
  if (n >= 1e7) return `₹${+(n / 1e7).toFixed(2)} Cr`
  if (n >= 1e5) return `₹${+(n / 1e5).toFixed(2)} L`
  return `₹${n.toLocaleString('en-IN')}`
}

interface TeamInfo {
  id: Scope
  name: string
  color: string
  /** Heading of the project list, and what one project is called. */
  listName: string
  itemName: string
  dateLabel: string
  placeholder: string
  /** Quick picks on the task form. */
  presets: string[]
  /** Project fields: a list of choices, a number or text. */
  fields: [key: string, label: string, kind: 'number' | 'text' | string[]][]
  /** Standard schedule: starts after n working days, and its length in working days. */
  stages: [stage: string, by: Stage['by'], startsAfter: number, days: number][]
  /** Dashboard figures, worked out from the team's projects. */
  figures: (projects: Project[]) => [label: string, value: string | number][]
}

export interface Team extends TeamInfo {
  id: TeamId
}

export const TEAMS: Team[] = [
  {
    id: 'sales',
    name: 'Sales',
    color: 'var(--t2)',
    listName: 'Deals',
    itemName: 'deal',
    dateLabel: 'Expected close',
    placeholder: 'e.g. Client name, annual licence',
    presets: [
      'Lead follow-up call',
      'Discovery meeting',
      'Product demo',
      'Proposal prepared',
      'Negotiation call',
      'Contract and advance collected',
      'Handover to implementation',
    ],
    fields: [
      ['stage', 'Deal stage', ['Lead', 'Demo done', 'Proposal sent', 'Negotiation', 'Won', 'Lost']],
      ['value', 'Deal value (₹)', 'number'],
      ['source', 'Lead source', 'text'],
    ],
    stages: [
      ['Lead qualification', 'inhouse', 0, 1],
      ['Discovery call', 'inhouse', 1, 1],
      ['Requirement gathering', 'inhouse', 2, 2],
      ['Product demo', 'inhouse', 4, 1],
      ['Demo feedback', 'outside', 5, 2],
      ['Proposal and pricing', 'inhouse', 7, 2],
      ['Proposal review', 'outside', 9, 4],
      ['Negotiation', 'inhouse', 13, 3],
      ['Contract approval', 'outside', 16, 3],
      ['Advance payment', 'outside', 19, 2],
      ['Handover to implementation', 'inhouse', 21, 1],
    ],
    figures: (projects) => {
      const value = (deals: Project[]) => rupees(sum(deals, (p) => p.details.value))
      const won = projects.filter((p) => p.details.stage === 'Won')
      const lost = projects.filter((p) => p.details.stage === 'Lost')
      const open = projects.filter((p) => !['Won', 'Lost'].includes(String(p.details.stage)))
      const closed = won.length + lost.length
      return [
        ['Open pipeline', value(open)],
        ['Won', value(won)],
        ['Win rate', closed ? percent(won.length / closed) : '–'],
      ]
    },
  },
  {
    id: 'training',
    name: 'Training',
    color: 'var(--t3)',
    listName: 'Training programmes',
    itemName: 'training programme',
    dateLabel: 'End date',
    placeholder: 'e.g. New user batch, January',
    presets: [
      'Training needs call',
      'Prepare slides and exercises',
      'Set up logins and demo data',
      'Conduct session',
      'Assessment and marking',
      'Collect feedback',
      'Follow-up support',
    ],
    fields: [
      ['mode', 'Mode', ['Online', 'On site', 'Hybrid']],
      ['people', 'Participants', 'number'],
      ['passed', 'Participants passed', 'number'],
      ['sessions', 'Sessions planned', 'number'],
    ],
    stages: [
      ['Training needs analysis', 'inhouse', 0, 2],
      ['Participant list and dates confirmed', 'outside', 2, 2],
      ['Curriculum and agenda', 'inhouse', 2, 3],
      ['Slides and exercises', 'inhouse', 5, 5],
      ['Logins and demo environment', 'inhouse', 8, 2],
      ['Trainer dry run', 'inhouse', 10, 1],
      ['Training sessions', 'inhouse', 11, 5],
      ['Hands-on practice', 'outside', 13, 4],
      ['Assessment', 'inhouse', 17, 1],
      ['Feedback collection', 'inhouse', 17, 2],
      ['Certificates and report', 'inhouse', 19, 1],
      ['Follow-up support', 'inhouse', 20, 3],
    ],
    figures: (projects) => {
      const completed = projects.filter((p) => p.status === 'Completed')
      const trained = sum(completed, (p) => p.details.people)
      return [
        ['Participants, all programmes', sum(projects, (p) => p.details.people)],
        ['Programmes completed', completed.length],
        ['Pass rate, completed', trained ? percent(sum(completed, (p) => p.details.passed) / trained) : '–'],
      ]
    },
  },
  {
    id: 'dev',
    name: 'Developer',
    color: 'var(--t1)',
    listName: 'Development projects',
    itemName: 'development project',
    dateLabel: 'Release date',
    placeholder: 'e.g. Reports module 2.0',
    presets: [
      'Feature development',
      'Bug fixing',
      'Code review',
      'API integration',
      'Testing',
      'Deployment',
      'Documentation',
      'Sprint planning',
    ],
    fields: [
      ['type', 'Type of work', ['New product', 'New feature', 'Integration', 'Client customisation', 'Maintenance']],
      ['release', 'Release version', 'text'],
      ['bugs', 'Open bugs', 'number'],
    ],
    stages: [
      ['Requirements and scope', 'inhouse', 0, 3],
      ['UI and UX design', 'inhouse', 2, 4],
      ['Technical design', 'inhouse', 3, 3],
      ['Sprint planning', 'inhouse', 6, 1],
      ['Development sprint 1', 'inhouse', 7, 10],
      ['Development sprint 2', 'inhouse', 17, 10],
      ['Code review', 'inhouse', 10, 17],
      ['Integration testing', 'inhouse', 25, 3],
      ['QA testing', 'inhouse', 27, 5],
      ['Bug fixing', 'inhouse', 29, 5],
      ['User acceptance', 'outside', 33, 3],
      ['Release notes and documentation', 'inhouse', 35, 2],
      ['Production release', 'inhouse', 37, 1],
      ['Post-release monitoring', 'inhouse', 38, 3],
    ],
    figures: (projects) => {
      const active = projects.filter((p) => p.status !== 'Completed')
      return [
        ['In development', active.length],
        ['Open bugs', sum(active, (p) => p.details.bugs)],
        ['Released', projects.length - active.length],
      ]
    },
  },
  {
    id: 'impl',
    name: 'Implementation',
    color: 'var(--t4)',
    listName: 'Implementations',
    itemName: 'implementation',
    dateLabel: 'Go-live date',
    placeholder: 'e.g. Client name, rollout',
    presets: [
      'Kick-off meeting',
      'Process study',
      'Configuration',
      'Data migration',
      'User acceptance testing',
      'Go-live support',
      'Client issue fix',
      'Client status update',
    ],
    fields: [
      ['phase', 'Phase', ['Kick-off', 'Process study', 'Configuration', 'Data migration', 'UAT', 'Live']],
      ['users', 'Client users', 'number'],
      ['modules', 'Modules', 'text'],
    ],
    stages: [
      ['Handover from sales', 'inhouse', 0, 1],
      ['Kick-off meeting', 'inhouse', 1, 1],
      ['Process study', 'inhouse', 2, 4],
      ['Client data collection', 'outside', 4, 5],
      ['Configuration', 'inhouse', 6, 6],
      ['Data migration', 'inhouse', 9, 4],
      ['Integrations', 'inhouse', 10, 4],
      ['Internal testing', 'inhouse', 13, 3],
      ['User acceptance testing', 'outside', 16, 4],
      ['Fixes from testing', 'inhouse', 19, 3],
      ['Key user training', 'inhouse', 20, 2],
      ['Go-live', 'inhouse', 22, 1],
      ['Go-live support', 'inhouse', 23, 5],
      ['Client sign-off', 'outside', 28, 1],
    ],
    figures: (projects) => {
      const isLive = (p: Project) => p.details.phase === 'Live' || p.status === 'Completed'
      const live = projects.filter(isLive)
      const now = today()
      const soon = projects.filter(
        (p) => !isLive(p) && p.deliveryDate >= now && p.deliveryDate <= addDays(now, 30),
      )
      return [
        ['Go-lives in next 30 days', soon.length],
        ['Clients live', live.length],
        ['Client users live', sum(live, (p) => p.details.users)],
      ]
    },
  },
]

const ALL_TEAMS: TeamInfo = {
  id: '',
  name: 'All teams',
  color: 'var(--mute)',
  listName: 'Projects',
  itemName: 'project',
  dateLabel: 'Target date',
  placeholder: '',
  presets: [],
  fields: [],
  stages: [],
  figures: () => [],
}

const teamsById = new Map<string, Team>(TEAMS.map((team) => [team.id, team]))

export const isTeam = (id: string): id is TeamId => teamsById.has(id)
export const teamInfo = (id: string): TeamInfo => teamsById.get(id) ?? ALL_TEAMS

export const standardSchedule = (teamId: string, startDate: string, off: Holidays): Stage[] => {
  const first = nextWorkday(startDate, off)
  return teamInfo(teamId).stages.map(([stage, by, startsAfter, days], i) => {
    const start = addWorkdays(first, startsAfter + 1, off)
    const end = addWorkdays(start, days, off)
    return { id: `st${i + 1}`, stage, by, start, days, end, status: 'Not started' }
  })
}
