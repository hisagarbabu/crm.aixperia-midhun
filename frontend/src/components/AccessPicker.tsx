import type { ProjectAccess, TeamId } from '../features/workspace/types'
import { useWorkspace } from '../hooks/useWorkspace'
import { TEAMS } from '../utils/teams'
import PeoplePicker from './PeoplePicker'
import ChipButton from './ui/ChipButton'

interface AccessPickerProps {
  /** Being in one of the teams, or being picked by name, gives access. */
  value: ProjectAccess
  onChange: (access: ProjectAccess) => void
}

const AccessPicker = ({ value, onChange }: AccessPickerProps) => {
  const { activePeople, personName } = useWorkspace()
  const { teams, people } = value
  const toggle = (id: TeamId) =>
    onChange({ ...value, teams: teams.includes(id) ? teams.filter((t) => t !== id) : [...teams, id] })
  const names = [
    ...TEAMS.filter((t) => teams.includes(t.id)).map((t) => `${t.name} team`),
    ...people.map((id) => personName(id)),
  ]

  return (
    <>
      <span className="label">Who can see this project</span>
      <div className="chips">
        {TEAMS.map((t) => (
          <ChipButton key={t.id} pressed={teams.includes(t.id)} onClick={() => toggle(t.id)}>
            {t.name}
          </ChipButton>
        ))}
      </div>
      <details className="more">
        <summary>Add single people{people.length > 0 && ` (${people.length})`}</summary>
        <PeoplePicker
          people={activePeople}
          value={people}
          onChange={(next) => onChange({ ...value, people: next })}
        />
      </details>
      <p className="note">
        {names.length ? `Visible to ${names.join(', ')}, and admins.` : 'Visible to admins only.'}
      </p>
    </>
  )
}

export default AccessPicker
