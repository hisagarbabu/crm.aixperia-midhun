import { useWorkspace } from '../../hooks/useWorkspace'

interface AssigneeOptionsProps {
  team: string
  /** Who has it now. They stay in the list even if they left the team. */
  current?: string
}

const AssigneeOptions = ({ team, current = '' }: AssigneeOptionsProps) => {
  const { activePeople, people } = useWorkspace()
  const choices = activePeople.filter((p) => p.team === team)
  return (
    <>
      <option value="">Not assigned</option>
      {people[current] && !choices.some((p) => p.id === current) && (
        <option value={current}>{people[current].name}</option>
      )}
      {choices.map((p) => (
        <option key={p.id} value={p.id}>
          {p.name}
        </option>
      ))}
    </>
  )
}

export default AssigneeOptions
