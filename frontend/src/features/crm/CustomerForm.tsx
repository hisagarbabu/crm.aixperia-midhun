import Button from '@mui/material/Button'
import Paper from '@mui/material/Paper'
import { useState, type FormEvent } from 'react'
import ConfirmButton from '../../components/ui/ConfirmButton'
import Field from '../../components/ui/Field'
import { Options, PeopleOptions } from '../../components/ui/options'
import SelectInput from '../../components/ui/SelectInput'
import TextInput from '../../components/ui/TextInput'
import type { ValueEvent } from '../../hooks/useForm'
import { useUnsavedChanges } from '../../hooks/useUnsavedChanges'
import { useWorkspace } from '../../hooks/useWorkspace'
import { useWorkspaceActions } from '../../hooks/useWorkspaceActions'
import { parseAmount } from '../../utils/amount'
import { CUSTOMER_STATUSES, PERIODS, expiryFor } from '../../utils/crm'
import type { Customer } from '../workspace/types'

type Fields = Omit<Customer, 'id' | 'sample' | 'log' | 'renewals'>

const BLANK: Fields = {
  name: '',
  contact: '',
  phone: '',
  email: '',
  place: '',
  status: 'Subscribed',
  owner: '',
  source: '',
  plan: '',
  users: '',
  value: '',
  period: 'Yearly',
  startDate: '',
  expiryDate: '',
  followUp: '',
  note: '',
}

interface CustomerFormProps {
  /** Leave out to add a customer. */
  customer?: Customer
  onBack?: () => void
  onAdded?: (id: string) => void
}

const CustomerForm = ({ customer, onBack, onAdded }: CustomerFormProps) => {
  const { customerList, activePeople, people, me } = useWorkspace()
  const { add, update } = useWorkspaceActions()
  // Only the edited fields, so other people's saves still show in the rest.
  const [edits, setEdits] = useState<Partial<Fields>>({})
  const [error, setError] = useState('')
  const dirty = Object.keys(edits).length > 0
  const markSaved = useUnsavedChanges(dirty)

  const original: Fields = customer ?? { ...BLANK, owner: people[me]?.team === 'sales' ? me : '' }
  const form: Fields = { ...original, ...edits }
  const isSubscriber = form.status === 'Subscribed'
  const ownerLeft = form.owner && !activePeople.some((p) => p.id === form.owner)

  const edit = (change: Partial<Fields>) => {
    setEdits((old) => ({ ...old, ...change }))
    setError('')
  }
  const bind = (key: keyof Fields) => ({
    value: form[key] as string,
    onChange: (e: ValueEvent) => edit({ [key]: e.target.value }),
  })
  const bindAmount = (key: 'users' | 'value') => ({
    type: 'number',
    min: 0,
    step: 'any',
    value: form[key],
    onChange: (e: ValueEvent) => edit({ [key]: parseAmount(e.target.value) }),
  })
  // The expiry date follows the start date and billing period, and can still be typed over.
  const editTerm = (change: Partial<Pick<Fields, 'startDate' | 'period'>>) => {
    const next = { ...form, ...change }
    edit({ ...change, expiryDate: expiryFor(next.startDate, next.period) || next.expiryDate })
  }

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    const name = form.name.trim().toLowerCase()
    if (customerList.some((c) => c.id !== customer?.id && c.name.toLowerCase() === name)) {
      setError('A customer with that name already exists.')
      return
    }
    if (form.startDate && form.expiryDate && form.expiryDate < form.startDate) {
      setError('The expiry date must be after the start date.')
      return
    }
    if (customer) {
      if (await update('customers', customer.id, edits, 'Customer saved')) setEdits({})
      return
    }
    const id = await add('customers', form, 'Customer added')
    if (!id) return
    setEdits({})
    markSaved()
    onAdded?.(id)
  }

  return (
    <>
      {!customer &&
        onBack &&
        (dirty ? (
          <ConfirmButton onConfirm={onBack} sure="Unsaved changes. Click again to leave">
            ← All customers
          </ConfirmButton>
        ) : (
          <Button variant="outlined" size="small" onClick={onBack}>
            ← All customers
          </Button>
        ))}
      <Paper component="section" className={customer ? undefined : 'form-top'}>
        <h2>{customer ? 'Customer details' : 'Add a customer'}</h2>
        <form className="form" onSubmit={submit} autoComplete="off">
          <Field wide label="Customer">
            <TextInput required maxLength={80} placeholder="Company or person" {...bind('name')} />
          </Field>
          <Field label="Contact person">
            <TextInput maxLength={80} {...bind('contact')} />
          </Field>
          <Field label="Phone">
            <TextInput type="tel" maxLength={40} {...bind('phone')} />
          </Field>
          <Field label="Email">
            <TextInput type="email" maxLength={200} {...bind('email')} />
          </Field>
          <Field label="Place">
            <TextInput maxLength={80} {...bind('place')} />
          </Field>
          <Field label="Status">
            <SelectInput {...bind('status')}>
              <Options of={CUSTOMER_STATUSES} />
            </SelectInput>
          </Field>
          <Field label="Owner">
            <SelectInput {...bind('owner')}>
              <option value="">Not assigned</option>
              {ownerLeft && <option value={form.owner}>{people[form.owner]?.name ?? 'Removed'}</option>}
              <PeopleOptions people={activePeople} />
            </SelectInput>
          </Field>
          <Field label="Plan">
            <TextInput maxLength={80} placeholder="e.g. Standard" {...bind('plan')} />
          </Field>
          <Field label="Users">
            <TextInput {...bindAmount('users')} />
          </Field>
          <Field label="Value per period (₹)">
            <TextInput {...bindAmount('value')} />
          </Field>
          <Field label="Billing period">
            <SelectInput value={form.period} onChange={(e) => editTerm({ period: e.target.value })}>
              <Options of={PERIODS} />
            </SelectInput>
          </Field>
          <Field label="Subscription start">
            <TextInput
              type="date"
              required={isSubscriber}
              value={form.startDate}
              onChange={(e) => editTerm({ startDate: e.target.value })}
            />
          </Field>
          <Field label="Subscription expiry">
            <TextInput type="date" required={isSubscriber} {...bind('expiryDate')} />
          </Field>
          <Field label="Next follow-up">
            <TextInput type="date" {...bind('followUp')} />
          </Field>
          <Field label="Lead source">
            <TextInput maxLength={80} {...bind('source')} />
          </Field>
          <Field wide label="Notes">
            <TextInput multiline maxLength={2000} {...bind('note')} />
          </Field>
          <div className="wide actions">
            <Button type="submit" disabled={!dirty}>
              {customer ? 'Save changes' : 'Add customer'}
            </Button>
            {customer && dirty && (
              <Button variant="outlined" onClick={() => setEdits({})}>
                Undo changes
              </Button>
            )}
            <span className={error ? 'late' : 'note'}>
              {error || (customer && dirty && 'Unsaved changes')}
            </span>
          </div>
        </form>
      </Paper>
    </>
  )
}

export default CustomerForm
