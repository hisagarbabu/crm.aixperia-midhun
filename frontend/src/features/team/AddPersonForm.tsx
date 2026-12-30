import Button from '@mui/material/Button'
import Paper from '@mui/material/Paper'
import type { FormEvent } from 'react'
import Field from '../../components/ui/Field'
import { TeamOptions } from '../../components/ui/options'
import SelectInput from '../../components/ui/SelectInput'
import TextInput from '../../components/ui/TextInput'
import { useForm } from '../../hooks/useForm'
import { useWorkspace } from '../../hooks/useWorkspace'
import { useWorkspaceActions } from '../../hooks/useWorkspaceActions'
import { TEAMS } from '../../utils/teams'

const AddPersonForm = () => {
  const { scope } = useWorkspace()
  const { add } = useWorkspaceActions()
  const [form, setForm, bind] = useForm({ name: '', team: scope || TEAMS[0].id, title: '' })

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    if (await add('people', form, `${form.name} added`)) setForm({ ...form, name: '', title: '' })
  }

  return (
    <Paper>
      <h2>Add a team member</h2>
      <form className="form" onSubmit={submit} autoComplete="off">
        <Field wide label="Name">
          <TextInput required maxLength={60} {...bind('name')} />
        </Field>
        <Field label="Team">
          <SelectInput {...bind('team')}>
            <TeamOptions />
          </SelectInput>
        </Field>
        <Field label="Role (optional)">
          <TextInput maxLength={60} placeholder="e.g. Trainer" {...bind('title')} />
        </Field>
        <div className="wide actions">
          <Button type="submit">Add person</Button>
        </div>
      </form>
      <p className="note">
        Then use "Give a login" beside their name. Members log their own tasks and work on queries, the
        calendar and, for sales, customers. Admins can also change projects, people and logins.
      </p>
      <p className="note">
        Removing someone closes their login and hides them from the lists. Their past tasks stay in the
        reports.
      </p>
    </Paper>
  )
}

export default AddPersonForm
