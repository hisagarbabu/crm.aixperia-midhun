import Button from '@mui/material/Button'
import Paper from '@mui/material/Paper'
import { useState, type FormEvent } from 'react'
import AccessPicker from '../../components/AccessPicker'
import Field from '../../components/ui/Field'
import { TeamOptions } from '../../components/ui/options'
import SelectInput from '../../components/ui/SelectInput'
import TextInput from '../../components/ui/TextInput'
import { useForm } from '../../hooks/useForm'
import { useWorkspace } from '../../hooks/useWorkspace'
import { useWorkspaceActions } from '../../hooks/useWorkspaceActions'
import { holidays, today } from '../../utils/dates'
import { TEAMS, standardSchedule, teamInfo } from '../../utils/teams'
import type { ProjectAccess, ProjectDetails, TeamId } from '../workspace/types'

/** What a new project of each team starts with. */
const FIRST_DETAILS: Partial<Record<TeamId, ProjectDetails>> = {
  sales: { stage: 'Lead' },
  impl: { phase: 'Kick-off' },
}
const BLANK = { name: '', client: '', startDate: '', deliveryDate: '', manager: '' }

const AddProjectForm = ({ onAdded }: { onAdded: (id: string) => void }) => {
  const { scope, projectList } = useWorkspace()
  const { add } = useWorkspaceActions()
  const [form, setForm, bind] = useForm({ ...BLANK, team: scope || TEAMS[0].id })
  const [access, setAccess] = useState<ProjectAccess>({ teams: [form.team], people: [] })
  const [standard, setStandard] = useState(true)
  const [error, setError] = useState('')
  const team = teamInfo(form.team)
  const scheduleDays = Math.max(...team.stages.map(([, , startsAfter, days]) => startsAfter + days))

  const changeTeam = (id: TeamId) => {
    setForm({ ...form, team: id })
    setAccess({ ...access, teams: [id] })
  }

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    const name = form.name.trim().toLowerCase()
    if (projectList.some((p) => p.name.toLowerCase() === name)) {
      setError('A project with that name already exists.')
      return
    }
    setError('')
    const startDate = form.startDate || today()
    const project = {
      ...form,
      access,
      startDate,
      details: FIRST_DETAILS[form.team] ?? {},
      schedule: standard ? standardSchedule(form.team, startDate, holidays('')) : [],
    }
    const id = await add('projects', project, 'Project added')
    if (id) onAdded(id)
  }

  return (
    <Paper>
      <h2>
        Add {/^[aeiou]/.test(team.itemName) ? 'an' : 'a'} {team.itemName}
      </h2>
      <form className="form" onSubmit={submit} autoComplete="off">
        <Field wide label="Team">
          <SelectInput value={form.team} onChange={(e) => changeTeam(e.target.value as TeamId)}>
            <TeamOptions />
          </SelectInput>
        </Field>
        <Field wide label="Project name">
          <TextInput required maxLength={80} placeholder={team.placeholder} {...bind('name')} />
        </Field>
        <Field label="Client">
          <TextInput maxLength={80} {...bind('client')} />
        </Field>
        <Field label="Owner">
          <TextInput maxLength={60} {...bind('manager')} />
        </Field>
        <Field label="Start date">
          <TextInput type="date" {...bind('startDate')} />
        </Field>
        <Field label={team.dateLabel}>
          <TextInput type="date" required {...bind('deliveryDate')} />
        </Field>
        <div className="wide">
          <AccessPicker value={access} onChange={setAccess} />
        </div>
        <label className="wide check">
          <input type="checkbox" checked={standard} onChange={(e) => setStandard(e.target.checked)} />
          Start with the standard schedule ({team.stages.length} stages, {scheduleDays} working days)
        </label>
        <div className="wide actions">
          <Button type="submit">Add project</Button>
          <span className="late">{error}</span>
        </div>
      </form>
      <p className="note">
        Completed projects leave the list people pick from, but their hours stay in the reports. A deal
        completes when its stage is Won or Lost.
      </p>
    </Paper>
  )
}

export default AddProjectForm
