// The rules behind the figures: what counts as done, late, on time or behind.
import type { CalendarEvent, Priority, Project, Stage, Task, Ticket } from '../features/workspace/types'
import { countWorkdays, daysBetween, holidays, today } from './dates'

const WEIGHT: Record<Priority, number> = { High: 3, Medium: 2, Low: 1 }
export const PRIORITIES: Priority[] = ['High', 'Medium', 'Low']
export const TASK_STATUSES = ['Not started', 'In progress', 'Done', 'Blocked']
export const TICKET_STATUSES = ['Open', 'In progress', 'Waiting on subscriber', 'Resolved']
export const STAGE_STATUSES = ['Not started', 'In progress', 'Done', 'On hold']
/** Working days allowed to resolve a query when no date is given. The server applies them. */
export const RESOLVE_DAYS: Record<Priority, number> = { High: 1, Medium: 3, Low: 5 }

export const sum = <T>(items: readonly T[], get: (item: T) => number | string | undefined): number =>
  items.reduce((total, item) => total + (Number(get(item)) || 0), 0)
export const round1 = (n: number): number => Math.round(n * 10) / 10
export const groupBy = <T>(items: readonly T[], keyOf: (item: T) => string): Map<string, T[]> => {
  const groups = new Map<string, T[]>()
  for (const item of items) {
    const key = keyOf(item)
    const group = groups.get(key)
    if (group) group.push(item)
    else groups.set(key, [item])
  }
  return groups
}

export const isDone = (item: Pick<Task | Stage, 'status'>): boolean => item.status === 'Done'
export const finishedOn = (task: Task): string => task.doneOn || task.date
export const isOverdue = (task: Task): boolean => !isDone(task) && !!task.due && task.due < today()

export const taskStats = (tasks: readonly Task[]) => {
  const done = tasks.filter(isDone)
  const onTime = done.filter((t) => !t.due || finishedOn(t) <= t.due).length
  return {
    count: tasks.length,
    done: done.length,
    rate: tasks.length ? done.length / tasks.length : 0,
    onTime: done.length ? onTime / done.length : 0,
    hours: round1(sum(tasks, (t) => t.hours)),
    score: sum(done, (t) => WEIGHT[t.priority]),
    overdue: tasks.filter(isOverdue).length,
    blocked: tasks.filter((t) => t.status === 'Blocked').length,
  }
}

export const isResolved = (ticket: Ticket): boolean => ticket.status === 'Resolved'
export const isTicketLate = (ticket: Ticket): boolean =>
  !isResolved(ticket) && !!ticket.due && ticket.due < today()

/** Average days to resolve, or null when nothing was resolved. */
export const averageDays = (tickets: readonly Ticket[]): number | null => {
  const done = tickets.filter((q) => isResolved(q) && q.resolvedOn && q.date)
  if (!done.length) return null
  return round1(sum(done, (q) => Math.max(0, daysBetween(q.date, q.resolvedOn))) / done.length)
}

/** Unresolved first, by due date and priority. Then the latest resolved. */
export const byUrgency = (a: Ticket, b: Ticket): number =>
  Number(isResolved(a)) - Number(isResolved(b)) ||
  (isResolved(a)
    ? b.resolvedOn.localeCompare(a.resolvedOn)
    : (a.due || '9').localeCompare(b.due || '9') || WEIGHT[b.priority] - WEIGHT[a.priority])

export const byStart = (a: Task | CalendarEvent, b: Task | CalendarEvent): number =>
  (a.date + a.start).localeCompare(b.date + b.start)

export type PillKind = 'ok' | 'risk' | 'bad' | 'none'

export interface ProjectHealth {
  kind: PillKind
  label: string
  /** 0 to 1. */
  progress: number
  ends: string
  behind: number
}

export const projectHealth = (
  project: Pick<Project, 'status' | 'schedule' | 'deliveryDate'>,
): ProjectHealth => {
  const { schedule: stages, deliveryDate, status } = project
  const now = today()
  const ends = stages.reduce((latest, s) => (s.end > latest ? s.end : latest), '')
  const total = sum(stages, (s) => s.days)
  const progress = total ? sum(stages.filter(isDone), (s) => s.days) / total : 0
  const behind = stages.filter((s) => !isDone(s) && s.end && s.end < now).length
  const health = (kind: PillKind, label: string): ProjectHealth => ({ kind, label, progress, ends, behind })

  if (status === 'Completed') return { ...health('ok', 'Completed'), progress: 1, behind: 0 }
  if (!stages.length) return health('none', 'No schedule')
  if (deliveryDate && deliveryDate < now) return health('bad', 'Past target date')
  if (deliveryDate && ends > deliveryDate) return health('bad', 'Ends after target date')
  if (behind) return health('risk', `${behind} stage${behind > 1 ? 's' : ''} behind`)
  return health('ok', 'On track')
}

export const plannedDays = (
  project: Pick<Project, 'startDate' | 'deliveryDate' | 'daysOff'>,
): number => countWorkdays(project.startDate, project.deliveryDate, holidays(project.daysOff))
