import type { Person } from '../features/workspace/types'
import { TEAMS } from '../utils/teams'
import ChipButton from './ui/ChipButton'
import LinkButton from './ui/LinkButton'

interface PeoplePickerProps {
  people: Person[]
  /** The ids of the chosen people. */
  value: string[]
  onChange: (ids: string[]) => void
}

/** Picks any number of people, grouped by team. */
const PeoplePicker = ({ people, value, onChange }: PeoplePickerProps) => {
  if (!people.length) {
    return (
      <div className="pick">
        <span className="note">Add people on the Team tab first.</span>
      </div>
    )
  }

  const toggle = (id: string) =>
    onChange(value.includes(id) ? value.filter((other) => other !== id) : [...value, id])

  return (
    <div className="pick">
      {TEAMS.map((team) => {
        const group = people.filter((p) => p.team === team.id)
        return (
          group.length > 0 && (
            <div key={team.id}>
              <LinkButton onClick={() => onChange([...new Set([...value, ...group.map((p) => p.id)])])}>
                {team.name}, add all
              </LinkButton>
              <div className="chips">
                {group.map((p) => (
                  <ChipButton key={p.id} pressed={value.includes(p.id)} onClick={() => toggle(p.id)}>
                    {p.name}
                  </ChipButton>
                ))}
              </div>
            </div>
          )
        )
      })}
    </div>
  )
}

export default PeoplePicker
