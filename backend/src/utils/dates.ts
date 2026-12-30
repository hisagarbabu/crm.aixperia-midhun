import { env } from '../config/env.js';

// Days are plain "YYYY-MM-DD" text and times are "HH:MM", so they never shift between time zones.
const DAY_MS = 24 * 60 * 60 * 1000;
const toUtc = (day: string): number => Date.parse(`${day}T00:00:00Z`);

const calendarDay = new Intl.DateTimeFormat('en-CA', {
  timeZone: env.APP_TIMEZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

/** Today in the company's time zone, whatever the server's own clock is set to. */
export const today = (): string => calendarDay.format(new Date());

export const addDays = (day: string, count: number): string =>
  new Date(toUtc(day) + count * DAY_MS).toISOString().slice(0, 10);

/** Every day except Sunday is a working day. */
const isWorkday = (day: string): boolean => new Date(toUtc(day)).getUTCDay() !== 0;

export const nextWorkday = (day: string): string => (isWorkday(day) ? day : addDays(day, 1));

/** The nth working day, counting the first one on or after `day` as 1. */
export const addWorkdays = (day: string, count: number): string => {
  let result = nextWorkday(day);
  for (let i = 1; i < count; i++) result = nextWorkday(addDays(result, 1));
  return result;
};

const minutes = (time: string): number => Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));

/** An end before the start means the work ran past midnight. */
export const hoursBetween = (start: string, end: string): number => {
  const span = minutes(end) - minutes(start);
  return Math.round(((span < 0 ? span + 1440 : span) / 60) * 100) / 100;
};
