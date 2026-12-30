import Paper from '@mui/material/Paper'
import { Empty } from '../../components/ui/labels'
import { useWorkspace } from '../../hooks/useWorkspace'
import { percent, type Team } from '../../utils/teams'
import { taskStats } from '../../utils/work'
import type { Task } from '../workspace/types'

interface CompletionRatesProps {
  tasks: Task[]
  teams: Team[]
  /** Shows only this person, if set. */
  person: string
}

/** By team, or by person once a team is chosen. */
const CompletionRates = ({ tasks, teams, person }: CompletionRatesProps) => {
  const { scope, teamPeople, teamOf } = useWorkspace()
  const people = teamPeople.filter((p) => !person || p.id === person)
  const groups = scope
    ? people.map(({ id, name }) => ({ id, name, tasks: tasks.filter((t) => t.personId === id) }))
    : teams.map(({ id, name }) => ({ id, name, tasks: tasks.filter((t) => teamOf(t) === id) }))

  return (
    <Paper component="section">
      <h3>Completion and on-time rate by {scope ? 'person' : 'team'}</h3>
      {!groups.length && <Empty>Nobody in this team yet.</Empty>}
      <div className="bars">
        {groups.map((group) => {
          const stats = taskStats(group.tasks)
          return (
            <div key={group.id} className="bar">
              <span>{group.name}</span>
              <div className="pair">
                <div className="track">
                  <div className="fill" style={{ width: percent(stats.rate), background: 'var(--strip)' }} />
                </div>
                <div className="track thin">
                  <div className="fill" style={{ width: percent(stats.onTime), background: 'var(--ok)' }} />
                </div>
              </div>
              <span className="v">
                {stats.count ? percent(stats.rate) : '–'}
                {stats.done > 0 && <small className="note">{percent(stats.onTime)} on time</small>}
              </span>
            </div>
          )
        })}
      </div>
      <div className="legend">
        <span>
          <i style={{ background: 'var(--strip)' }} />
          Completed
        </span>
        <span>
          <i style={{ background: 'var(--ok)' }} />
          On time
        </span>
      </div>
    </Paper>
  )
}

export default CompletionRates
