import Button from '@mui/material/Button'
import { useState, type FormEvent } from 'react'
import ChipButton from '../../components/ui/ChipButton'
import Field from '../../components/ui/Field'
import { Options } from '../../components/ui/options'
import SelectInput from '../../components/ui/SelectInput'
import TextInput from '../../components/ui/TextInput'
import { useForm } from '../../hooks/useForm'
import { useWorkspace } from '../../hooks/useWorkspace'
import { useWorkspaceActions } from '../../hooks/useWorkspaceActions'
import { hoursBetween, shortDate, today } from '../../utils/dates'
import { TEAMS, teamInfo } from '../../utils/teams'
import { PRIORITIES, TASK_STATUSES, isDone } from '../../utils/work'
import type { Person } from '../workspace/types'

const blankTask = () => ({
  title: '',
  projectId: '',
  stageId: '',
  date: today(),
  due: '',
  start: '',
  end: '',
  priority: 'Medium',
  status: 'In progress',
  note: '',
})

const TaskForm = ({ person }: { person: Person }) => {
  const { projects, projectList } = useWorkspace()
  const { add } = useWorkspaceActions()
  const [form, setForm, bind] = useForm(blankTask)
  const [error, setError] = useState('')

  const active = projectList.filter((p) => p.status !== 'Completed')
  // The person's own team first, then the others, then work outside any project.
  const order = [person.team, ...TEAMS.map((t) => t.id).filter((id) => id !== person.team), '']
  const stages = (projects[form.projectId]?.schedule ?? []).filter((s) => !isDone(s))
  const hours = hoursBetween(form.start, form.end)

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    if (!projects[form.projectId]) {
      setError('Choose the project this task is for.')
      return
    }
    setError('')
    if (await add('tasks', { ...form, personId: person.id }, 'Task saved')) {
      const { date, projectId, stageId, end } = form
      setForm({ ...blankTask(), date, projectId, stageId, start: end })
    }
  }

  return (
    <form className="form" onSubmit={submit} autoComplete="off">
      <div className="wide">
        <span className="label">Common tasks for {teamInfo(person.team).name}</span>
        <div className="chips">
          {teamInfo(person.team).presets.map((title) => (
            <ChipButton key={title} onClick={() => setForm({ ...form, title })}>
              {title}
            </ChipButton>
          ))}
        </div>
      </div>
      <Field wide label="Task">
        <TextInput required maxLength={140} placeholder="What did you work on?" {...bind('title')} />
      </Field>
      <Field wide label="Project">
        <SelectInput
          required
          value={form.projectId}
          onChange={(e) => setForm({ ...form, projectId: e.target.value, stageId: '' })}
        >
          <option value="">Choose a project</option>
          {order.map((team) => {
            const group = active.filter((p) => p.team === team)
            return (
              group.length > 0 && (
                <optgroup key={team} label={team ? teamInfo(team).listName : 'Not a project'}>
                  {group.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                      {p.client && ` · ${p.client}`}
                    </option>
                  ))}
                </optgroup>
              )
            )
          })}
        </SelectInput>
      </Field>
      <Field wide label="Schedule stage (optional)">
        <SelectInput {...bind('stageId')}>
          <option value="">No particular stage</option>
          {stages.map((s) => (
            <option key={s.id} value={s.id}>
              {s.stage} · {shortDate(s.start)}–{shortDate(s.end)}
            </option>
          ))}
        </SelectInput>
      </Field>
      <Field label="Date">
        <TextInput type="date" required {...bind('date')} />
      </Field>
      <Field label="Due date">
        <TextInput type="date" {...bind('due')} />
      </Field>
      <Field label="Start time">
        <TextInput type="time" required {...bind('start')} />
      </Field>
      <Field label="End time">
        <TextInput type="time" required {...bind('end')} />
      </Field>
      <div>
        <span className="label">Hours</span>
        <output className="num hours">{hours === null ? '–' : `${hours} h`}</output>
      </div>
      <Field label="Priority">
        <SelectInput {...bind('priority')}>
          <Options of={PRIORITIES} />
        </SelectInput>
      </Field>
      <Field label="Status">
        <SelectInput {...bind('status')}>
          <Options of={TASK_STATUSES} />
        </SelectInput>
      </Field>
      <Field wide label="Notes (optional)">
        <TextInput maxLength={240} placeholder="Anything the manager should know" {...bind('note')} />
      </Field>
      <div className="wide actions">
        <Button type="submit">Save task</Button>
        <span className="late">{error}</span>
      </div>
    </form>
  )
}

export default TaskForm
