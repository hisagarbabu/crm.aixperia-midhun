import Field from '../../components/ui/Field'
import { Options } from '../../components/ui/options'
import SelectInput from '../../components/ui/SelectInput'
import TextInput from '../../components/ui/TextInput'
import type { ValueEvent } from '../../hooks/useForm'
import { parseAmount } from '../../utils/amount'
import { teamInfo } from '../../utils/teams'
import type { Project } from '../workspace/types'
import type { ProjectEdits } from './ProjectDetail'

interface ProjectFieldsProps {
  draft: Project
  disabled: boolean
  onEdit: (change: ProjectEdits) => void
}

const ProjectFields = ({ draft, disabled, onEdit }: ProjectFieldsProps) => {
  const team = teamInfo(draft.team)
  const bind = (key: 'name' | 'client' | 'manager' | 'startDate' | 'deliveryDate' | 'daysOff') => ({
    value: draft[key],
    disabled,
    onChange: (e: ValueEvent) => onEdit({ [key]: e.target.value }),
  })
  const bindDetail = (key: string, parse: (text: string) => string | number = String) => ({
    value: String(draft.details[key] ?? ''),
    disabled,
    onChange: (e: ValueEvent) => onEdit({ details: { ...draft.details, [key]: parse(e.target.value) } }),
  })

  const inputFor = (key: string, kind: 'number' | 'text' | string[]) => {
    if (Array.isArray(kind)) {
      return (
        <SelectInput {...bindDetail(key)}>
          <option value="">Not set</option>
          <Options of={kind} />
        </SelectInput>
      )
    }
    if (kind === 'number') return <TextInput type="number" min="0" step="any" {...bindDetail(key, parseAmount)} />
    return <TextInput maxLength={80} {...bindDetail(key)} />
  }

  return (
    <div className="form">
      <Field label="Project name">
        <TextInput maxLength={80} {...bind('name')} />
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
        <TextInput type="date" {...bind('deliveryDate')} />
      </Field>
      <Field label="Holidays (Sundays are off)">
        <TextInput maxLength={400} placeholder="2026-12-25, 2027-01-01" {...bind('daysOff')} />
      </Field>
      {team.fields.map(([key, label, kind]) => (
        <Field key={key} label={label}>
          {inputFor(key, kind)}
        </Field>
      ))}
    </div>
  )
}

export default ProjectFields
