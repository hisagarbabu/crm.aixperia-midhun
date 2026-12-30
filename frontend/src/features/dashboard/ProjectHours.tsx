import Paper from '@mui/material/Paper'
import { Empty, TeamLegend } from '../../components/ui/labels'
import { useWorkspace } from '../../hooks/useWorkspace'
import { percent, type Team } from '../../utils/teams'
import { groupBy, round1, sum } from '../../utils/work'
import type { Task } from '../workspace/types'

const MAX_SHOWN = 15

const ProjectHours = ({ tasks, teams }: { tasks: Task[]; teams: Team[] }) => {
  const { projectName, teamOf, scope } = useWorkspace()
  const groups = [...groupBy(tasks, (t) => t.projectId)]
    .map(([id, group]) => ({
      id,
      name: projectName(group[0]),
      count: group.length,
      hours: sum(group, (t) => t.hours),
      parts: teams
        .map((team) => ({ team, hours: sum(group.filter((t) => teamOf(t) === team.id), (t) => t.hours) }))
        .filter((part) => part.hours),
    }))
    .filter((group) => group.hours)
    .sort((a, b) => b.hours - a.hours)
    .slice(0, MAX_SHOWN)

  return (
    <Paper component="section" className="gap">
      <h3>Hours by project</h3>
      {!groups.length && <Empty>No hours logged in this period.</Empty>}
      <div className="bars">
        {groups.map((group) => (
          <div key={group.id} className="bar wide-name">
            <span>{group.name}</span>
            <div className="split" style={{ width: percent(group.hours / groups[0].hours) }}>
              {group.parts.map(({ team, hours }) => (
                <div
                  key={team.id}
                  className="fill"
                  title={`${team.name}: ${round1(hours)} h`}
                  style={{ width: percent(hours / group.hours), background: team.color }}
                />
              ))}
            </div>
            <span className="v">
              {round1(group.hours)} h
              <small className="note">
                {group.count} task{group.count > 1 && 's'}
              </small>
            </span>
          </div>
        ))}
      </div>
      {groups.length > 0 && <TeamLegend scope={scope} />}
    </Paper>
  )
}

export default ProjectHours
