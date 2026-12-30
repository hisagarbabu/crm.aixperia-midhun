import Button from '@mui/material/Button'
import Paper from '@mui/material/Paper'
import type { FormEvent } from 'react'
import Field from '../../components/ui/Field'
import { Options } from '../../components/ui/options'
import SelectInput from '../../components/ui/SelectInput'
import TextInput from '../../components/ui/TextInput'
import { useForm } from '../../hooks/useForm'
import { useWorkspaceActions } from '../../hooks/useWorkspaceActions'
import { parseAmount } from '../../utils/amount'
import { PERIODS, expiryFor } from '../../utils/crm'
import { addDays, fullDate, today } from '../../utils/dates'
import { rupees } from '../../utils/teams'
import type { Customer } from '../workspace/types'

/** Starts the day after the current subscription ends. */
const nextTerm = ({ expiryDate, period, plan, value }: Customer) => {
  const startDate = expiryDate ? addDays(expiryDate, 1) : today()
  return { startDate, period, expiryDate: expiryFor(startDate, period), plan, value }
}

const RenewForm = ({ customer }: { customer: Customer }) => {
  const { send } = useWorkspaceActions()
  const [form, setForm, bind] = useForm(() => nextTerm(customer))

  const editTerm = (change: { startDate?: string; period?: string }) =>
    setForm((old) => {
      const next = { ...old, ...change }
      return { ...next, expiryDate: expiryFor(next.startDate, next.period) || next.expiryDate }
    })
  const submit = (event: FormEvent) => {
    event.preventDefault()
    void send('POST', `/customers/${customer.id}/renewals`, form, 'Subscription renewed')
  }

  return (
    <Paper component="section">
      <h3>{customer.expiryDate ? 'Renew the subscription' : 'Start a subscription'}</h3>
      <form className="form" onSubmit={submit} autoComplete="off">
        <Field label="New start">
          <TextInput
            type="date"
            required
            value={form.startDate}
            onChange={(e) => editTerm({ startDate: e.target.value })}
          />
        </Field>
        <Field label="Billing period">
          <SelectInput value={form.period} onChange={(e) => editTerm({ period: e.target.value })}>
            <Options of={PERIODS} />
          </SelectInput>
        </Field>
        <Field label="New expiry">
          <TextInput type="date" required min={form.startDate} {...bind('expiryDate')} />
        </Field>
        <Field label="Plan">
          <TextInput maxLength={80} {...bind('plan')} />
        </Field>
        <Field label="Value (₹)">
          <TextInput
            type="number"
            min="0"
            step="any"
            value={form.value}
            onChange={(e) => setForm({ ...form, value: parseAmount(e.target.value) })}
          />
        </Field>
        <div className="wide actions">
          <Button type="submit">{customer.expiryDate ? 'Renew' : 'Start'}</Button>
        </div>
      </form>
      {customer.renewals.length > 0 && (
        <>
          <h3>Earlier subscriptions</h3>
          <ul className="log">
            {customer.renewals.toReversed().map((past) => (
              <li key={past.startDate + past.renewedAt}>
                {fullDate(past.startDate)} to {fullDate(past.expiryDate)}
                <div className="note">
                  {[past.plan, past.value !== '' && rupees(past.value)].filter(Boolean).join(' · ')}
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </Paper>
  )
}

export default RenewForm
