import Button from '@mui/material/Button'
import Paper from '@mui/material/Paper'
import type { FormEvent } from 'react'
import Field from '../../components/ui/Field'
import { Options } from '../../components/ui/options'
import SelectInput from '../../components/ui/SelectInput'
import TextInput from '../../components/ui/TextInput'
import { useForm } from '../../hooks/useForm'
import { useWorkspaceActions } from '../../hooks/useWorkspaceActions'
import { CONTACT_KINDS } from '../../utils/crm'
import { longDate, toDay } from '../../utils/dates'
import type { Customer } from '../workspace/types'

const MAX_SHOWN = 50

const ContactLog = ({ customer }: { customer: Customer }) => {
  const { send } = useWorkspaceActions()
  const [form, setForm, bind] = useForm({ kind: 'Call', text: '', followUp: '' })

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    const { followUp, ...note } = form
    // An empty date keeps the follow-up that is already set.
    const body = followUp ? form : note
    if (await send('POST', `/customers/${customer.id}/notes`, body, 'Added')) {
      setForm({ ...form, text: '', followUp: '' })
    }
  }

  return (
    <Paper component="section">
      <h3>Contact history</h3>
      <form className="form" onSubmit={submit} autoComplete="off">
        <Field label="Type">
          <SelectInput {...bind('kind')}>
            <Options of={CONTACT_KINDS} />
          </SelectInput>
        </Field>
        <Field label="Next follow-up">
          <TextInput type="date" {...bind('followUp')} />
        </Field>
        <Field wide label="What was discussed">
          <TextInput multiline required maxLength={1000} {...bind('text')} />
        </Field>
        <div className="wide actions">
          <Button size="small" type="submit">
            Add to history
          </Button>
        </div>
      </form>
      <ul className="log">
        {customer.log
          .toReversed()
          .slice(0, MAX_SHOWN)
          .map((entry) => (
            <li key={entry.at + entry.text}>
              <b>{entry.kind}</b>{' '}
              <span className="note">
                {longDate(toDay(new Date(entry.at)))} · {entry.by}
              </span>
              <p>{entry.text}</p>
            </li>
          ))}
      </ul>
    </Paper>
  )
}

export default ContactLog
