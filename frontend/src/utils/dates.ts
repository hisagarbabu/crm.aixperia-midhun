// Dates are plain "YYYY-MM-DD" text in the viewer's own calendar, times are "HH:MM".
const pad = (n: number): string => String(n).padStart(2, '0')

export const toDay = (date: Date): string =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`

export const parseDay = (day: string): Date => {
  const [year, month, date] = day.split('-').map(Number)
  return new Date(year, (month || 1) - 1, date || 1)
}

export const today = (): string => toDay(new Date())

export const addDays = (day: string, count: number): string => {
  const date = parseDay(day)
  date.setDate(date.getDate() + count)
  return toDay(date)
}

/** The Monday of that week. */
export const weekStart = (day: string): string => addDays(day, -((parseDay(day).getDay() + 6) % 7))

export const daysBetween = (from: string, to: string): number =>
  Math.round((parseDay(to).getTime() - parseDay(from).getTime()) / 864e5)

export const daysLeft = (day: string): number | null => (day ? daysBetween(today(), day) : null)

const formatter =
  (options: Intl.DateTimeFormatOptions) =>
  (day: string): string =>
    day ? parseDay(day).toLocaleDateString(undefined, options) : ''

export const shortDate = formatter({ day: 'numeric', month: 'short' })
export const dayDate = formatter({ weekday: 'short', day: 'numeric', month: 'short' })
export const longDate = formatter({ weekday: 'long', day: 'numeric', month: 'long' })
export const monthName = formatter({ month: 'long', year: 'numeric' })
export const weekday = (day: string, style: 'short' | 'narrow' = 'short'): string =>
  parseDay(day).toLocaleDateString(undefined, { weekday: style })
/** Subscriptions run across years, so their dates always show the year. */
export const fullDate = (day: string): string => (day ? `${shortDate(day)} ${day.slice(0, 4)}` : '–')

export const minutes = (time: string): number | null => {
  const match = /^(\d{1,2}):(\d{2})/.exec(time)
  return match ? Number(match[1]) * 60 + Number(match[2]) : null
}

export const clock = (total: number): string => `${pad(Math.floor(total / 60))}:${pad(total % 60)}`

/** The server works this out again when a task is saved. */
export const hoursBetween = (start: string, end: string): number | null => {
  const from = minutes(start)
  const to = minutes(end)
  if (from === null || to === null) return null
  // An end before the start means the work ran past midnight.
  return Math.round(((to < from ? to + 1440 - from : to - from) / 60) * 100) / 100
}

export const showTime = (time: string): string => {
  const total = minutes(time)
  if (total === null) return ''
  return new Date(2000, 0, 1, Math.floor(total / 60), total % 60).toLocaleTimeString(undefined, {
    hour: 'numeric',
    minute: '2-digit',
  })
}

// Working days: every day except Sundays and the project's own holidays.
export type Holidays = ReadonlySet<string>

export const holidays = (text: string): Holidays => new Set(text.match(/\d{4}-\d{2}-\d{2}/g) ?? [])

export const isWorkday = (day: string, off: Holidays): boolean =>
  parseDay(day).getDay() !== 0 && !off.has(day)

export const nextWorkday = (day: string, off: Holidays): string => {
  let result = day
  for (let i = 0; i < 400 && !isWorkday(result, off); i++) result = addDays(result, 1)
  return result
}

/** The nth working day, counting the first one on or after `day` as 1. */
export const addWorkdays = (day: string, count: number, off: Holidays): string => {
  let result = nextWorkday(day, off)
  for (let i = 1; i < count; i++) result = nextWorkday(addDays(result, 1), off)
  return result
}

export const countWorkdays = (from: string, to: string, off: Holidays): number => {
  if (!from || !to) return 0
  let count = 0
  for (let day = from, i = 0; day <= to && i < 2000; day = addDays(day, 1), i++) {
    if (isWorkday(day, off)) count++
  }
  return count
}
