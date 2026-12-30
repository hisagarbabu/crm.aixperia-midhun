import type { Person } from '../../features/workspace/types'
import { TEAMS } from '../../utils/teams'

export const Options = ({ of }: { of: readonly string[] }) =>
  of.map((option) => <option key={option}>{option}</option>)

export const TeamOptions = () =>
  TEAMS.map((team) => (
    <option key={team.id} value={team.id}>
      {team.name}
    </option>
  ))

/** People grouped by team, for any select that picks a person. */
export const PeopleOptions = ({ people }: { people: Person[] }) =>
  TEAMS.map((team) => {
    const group = people.filter((p) => p.team === team.id)
    return (
      group.length > 0 && (
        <optgroup key={team.id} label={team.name}>
          {group.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </optgroup>
      )
    )
  })
