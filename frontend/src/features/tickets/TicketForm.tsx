import Button from '@mui/material/Button'
import Paper from '@mui/material/Paper'
import type { FormEvent } from 'react'
import Field from '../../components/ui/Field'
import { Options, TeamOptions } from '../../components/ui/options'
import SelectInput from '../../components/ui/SelectInput'
import TextInput from '../../components/ui/TextInput'
import { useForm } from '../../hooks/useForm'
import { useWorkspace } from '../../hooks/useWorkspace'
import { useWorkspaceActions } from '../../hooks/useWorkspaceActions'
import { PRIORITIES, RESOLVE_DAYS } from '../../utils/work'
import AssigneeOptions from './AssigneeOptions'

const CATEGORIES = [
  'How-to question',
  'Technical issue',
  'Billing or subscription',
  'Login or access',
  'Data or report',
  'Feature request',
  'Training request',
  'Other',
]
const CHANNELS = ['Phone', 'WhatsApp', 'Email', 'Meeting', 'Other']

const TicketForm = () => {
  const { ticketList, customerList, scope } = useWorkspace()
  const { add } = useWorkspaceActions()
  const [form, setForm, bind] = useForm({
    subscriber: '',
    title: '',
    details: '',
    category: CATEGORIES[0],
    via: CHANNELS[0],
    team: scope || 'impl',
    personId: '',
    priority: 'Medium',
    due: '',
  })
  const subscribers = [
    ...new Set([...customerList.map((c) => c.name), ...ticketList.map((q) => q.subscriber)]),
  ].sort()

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    if (await add('tickets', form, 'Query saved')) {
      setForm({ ...form, subscriber: '', title: '', details: '', priority: 'Medium', due: '' })
    }
  }

  return (
    <Paper>
      <h2>Log a subscriber query</h2>
      <form className="form" onSubmit={submit} autoComplete="off">
        <Field wide label="Subscriber">
          <TextInput
            required
            maxLength={80}
            list="subscribers"
            placeholder="Company or person"
            {...bind('subscriber')}
          />
        </Field>
        <datalist id="subscribers">
          {subscribers.map((name) => (
            <option key={name} value={name} />
          ))}
        </datalist>
        <Field wide label="Query">
          <TextInput required maxLength={140} placeholder="What do they need resolved?" {...bind('title')} />
        </Field>
        <Field wide label="Details (optional)">
          <TextInput multiline maxLength={2000} {...bind('details')} />
        </Field>
        <Field label="Type">
          <SelectInput {...bind('category')}>
            <Options of={CATEGORIES} />
          </SelectInput>
        </Field>
        <Field label="Received by">
          <SelectInput {...bind('via')}>
            <Options of={CHANNELS} />
          </SelectInput>
        </Field>
        <Field label="Team">
          <SelectInput
            value={form.team}
            onChange={(e) => setForm({ ...form, team: e.target.value as typeof form.team, personId: '' })}
          >
            <TeamOptions />
          </SelectInput>
        </Field>
        <Field label="Assign to">
          <SelectInput {...bind('personId')}>
            <AssigneeOptions team={form.team} />
          </SelectInput>
        </Field>
        <Field label="Priority">
          <SelectInput {...bind('priority')}>
            <Options of={PRIORITIES} />
          </SelectInput>
        </Field>
        <Field label="Resolve by">
          <TextInput type="date" {...bind('due')} />
        </Field>
        <p className="wide note">
          Leave the date empty to use the standard: High {RESOLVE_DAYS.High} working day, Medium{' '}
          {RESOLVE_DAYS.Medium}, Low {RESOLVE_DAYS.Low}.
        </p>
        <div className="wide actions">
          <Button type="submit">Save query</Button>
        </div>
      </form>
    </Paper>
  )
}

export default TicketForm
