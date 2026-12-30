// Subscription dates and what state a customer is in.
import type { Customer } from '../features/workspace/types'
import { addDays, daysBetween, parseDay, toDay, today } from './dates'
import type { PillKind } from './work'

export const CUSTOMER_STATUSES = ['Prospect', 'Subscribed', 'Cancelled']
export const CONTACT_KINDS = ['Call', 'WhatsApp', 'Email', 'Meeting', 'Note']
/** Billing periods in months. Custom leaves the expiry date to be typed. */
const PERIOD_MONTHS: Record<string, number> = {
  Monthly: 1,
  Quarterly: 3,
  'Half-yearly': 6,
  Yearly: 12,
  'Two years': 24,
  Custom: 0,
}
export const PERIODS = Object.keys(PERIOD_MONTHS)
/** A subscription shows as due this many days before it expires. */
export const SOON = 30

/**
 * A year from 1 Jan ends on 31 Dec. If the end month is too short for the start day, it ends on
 * that month's last day.
 */
export const expiryFor = (startDate: string, period: string): string => {
  const months = PERIOD_MONTHS[period]
  if (!startDate || !months) return ''
  const from = parseDay(startDate)
  const next = new Date(from.getFullYear(), from.getMonth() + months, 1)
  const lastDay = new Date(next.getFullYear(), next.getMonth() + 1, 0).getDate()
  if (from.getDate() > lastDay) {
    return toDay(new Date(next.getFullYear(), next.getMonth(), lastDay))
  }
  next.setDate(from.getDate())
  return addDays(toDay(next), -1)
}

/** Null when there is no running subscription. */
const daysToExpiry = (c: Customer): number | null =>
  c.status === 'Subscribed' && c.expiryDate ? daysBetween(today(), c.expiryDate) : null

export const isExpired = (c: Customer): boolean => (daysToExpiry(c) ?? 0) < 0
export const isExpiring = (c: Customer): boolean => {
  const left = daysToExpiry(c)
  return left !== null && left >= 0 && left <= SOON
}
export const needsRenewal = (c: Customer): boolean => isExpired(c) || isExpiring(c)
export const followUpDue = (c: Customer): boolean =>
  c.status !== 'Cancelled' && !!c.followUp && c.followUp <= today()

const days = (n: number): string => `${n} day${n === 1 ? '' : 's'}`
const expiryText = (left: number): string => {
  if (left === 0) return 'Expires today'
  return left > 0 ? `Expires in ${days(left)}` : `Expired ${days(-left)} ago`
}

export const customerState = (c: Customer): { kind: PillKind; label: string } => {
  const left = daysToExpiry(c)
  if (left === null) return { kind: c.status === 'Subscribed' ? 'ok' : 'none', label: c.status }
  if (left < 0) return { kind: 'bad', label: expiryText(left) }
  if (left <= SOON) return { kind: 'risk', label: expiryText(left) }
  return { kind: 'ok', label: 'Active' }
}

/** Soonest to expire first, then everyone without a date. */
export const byExpiry = (a: Customer, b: Customer): number =>
  (daysToExpiry(a) ?? 1e6) - (daysToExpiry(b) ?? 1e6) || a.name.localeCompare(b.name)
