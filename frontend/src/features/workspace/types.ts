export type TeamId = 'sales' | 'training' | 'dev' | 'impl'
/** '' means all teams. */
export type Scope = TeamId | ''

export type FeatureId = 'log' | 'dashboard' | 'projects' | 'crm' | 'calendar' | 'queries' | 'team'
export type Features = Record<FeatureId, boolean>

export type Priority = 'High' | 'Medium' | 'Low'
/** '' when it was left empty. */
export type Amount = number | ''

interface WorkspaceRecord {
  id: string
  sample?: boolean
}

export interface Person extends WorkspaceRecord {
  name: string
  team: TeamId
  title: string
  active: boolean
}

export interface Stage {
  id: string
  stage: string
  by: 'inhouse' | 'outside'
  start: string
  end: string
  days: number
  status: string
}

export interface ProjectAccess {
  teams: TeamId[]
  people: string[]
}

/** Fields that only some teams use. The keys are listed per team in utils/teams.ts. */
export type ProjectDetails = Partial<Record<string, string | number>>

export interface Project extends WorkspaceRecord {
  name: string
  team: Scope
  client: string
  manager: string
  startDate: string
  deliveryDate: string
  daysOff: string
  status: 'Active' | 'Completed'
  details: ProjectDetails
  schedule: Stage[]
  access: ProjectAccess
  /** The one project for work that belongs to no team. */
  internal: boolean
}

export interface Task extends WorkspaceRecord {
  personId: string
  team: TeamId
  title: string
  projectId: string
  projectName: string
  stageId: string
  stageName: string
  date: string
  due: string
  start: string
  end: string
  hours: number
  priority: Priority
  status: string
  doneOn: string
  note: string
}

export interface Ticket extends WorkspaceRecord {
  no: string
  subscriber: string
  title: string
  details: string
  category: string
  via: string
  team: TeamId
  personId: string
  priority: Priority
  date: string
  due: string
  status: string
  resolution: string
  resolvedOn: string
  loggedBy: string
}

export interface CalendarEvent extends WorkspaceRecord {
  type: string
  team: TeamId
  title: string
  date: string
  start: string
  end: string
  who: string[]
  projectId: string
  client: string
  place: string
  note: string
  series: string
  cancelled: boolean
}

export interface ContactLogEntry {
  at: string
  by: string
  kind: string
  text: string
}

export interface PastSubscription {
  startDate: string
  expiryDate: string
  plan: string
  value: Amount
  renewedAt: string
}

export interface Customer extends WorkspaceRecord {
  name: string
  contact: string
  phone: string
  email: string
  place: string
  status: string
  owner: string
  source: string
  plan: string
  users: Amount
  value: Amount
  period: string
  startDate: string
  expiryDate: string
  followUp: string
  note: string
  log: ContactLogEntry[]
  renewals: PastSubscription[]
}

export interface TeamSettings extends WorkspaceRecord {
  id: TeamId
  features: Features
}

export interface WorkspaceRecords {
  people: Person
  projects: Project
  tasks: Task
  tickets: Ticket
  events: CalendarEvent
  customers: Customer
  settings: TeamSettings
}
export type Collection = keyof WorkspaceRecords
export type RecordsById = { [C in Collection]: Record<string, WorkspaceRecords[C]> }

export interface Viewer {
  isAdmin: boolean
  /** Empty for an admin who is not on the team list. */
  personId: string
  displayName: string
  features: Features
}

/** Sent when the live stream opens, and again when access rules change. */
export interface Snapshot {
  viewer: Viewer
  records: { [C in Collection]: WorkspaceRecords[C][] }
}

/** A saved record, or null when it was deleted or can no longer be seen. */
export type Change = {
  [C in Collection]: { collection: C; id: string; data: WorkspaceRecords[C] | null }
}[Collection]

export interface SaveRequest {
  method: 'POST' | 'PATCH' | 'DELETE'
  path: string
  body?: unknown
  /** Shown when it worked. Null shows nothing. */
  done: string | null
}
