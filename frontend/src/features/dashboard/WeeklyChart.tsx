import Paper from '@mui/material/Paper'
import { TeamLegend } from '../../components/ui/labels'
import { useWorkspace } from '../../hooks/useWorkspace'
import { addDays, shortDate, today, weekStart } from '../../utils/dates'
import { percent, type Team } from '../../utils/teams'
import { finishedOn, isDone } from '../../utils/work'
import type { Task } from '../workspace/types'

const WEEKS = 8
const MAX_HEIGHT = 130

const WeeklyChart = ({ tasks, teams }: { tasks: Task[]; teams: Team[] }) => {
  const { scope, teamOf } = useWorkspace()
  const first = addDays(weekStart(today()), -7 * (WEEKS - 1))
  const finished = tasks.filter(isDone)
  const weeks = Array.from({ length: WEEKS }, (_, i) => {
    const from = addDays(first, i * 7)
    const until = addDays(from, 7)
    const done = finished.filter((t) => finishedOn(t) >= from && finishedOn(t) < until)
    const parts = teams
      .map((team) => ({ team, count: done.filter((t) => teamOf(t) === team.id).length }))
      .filter((part) => part.count)
    return { from, total: done.length, parts }
  })
  const max = Math.max(1, ...weeks.map((week) => week.total))

  return (
    <Paper component="section">
      <h3>Tasks completed per week</h3>
      <div className="cols">
        {weeks.map((week) => (
          <div key={week.from} className="col">
            <b>{week.total || ''}</b>
            <div className="stack" style={{ height: (week.total / max) * MAX_HEIGHT }}>
              {week.parts.map(({ team, count }) => (
                <div
                  key={team.id}
                  title={`${team.name}: ${count}`}
                  style={{ height: percent(count / week.total), background: team.color }}
                />
              ))}
            </div>
            <small>{shortDate(week.from)}</small>
          </div>
        ))}
      </div>
      <TeamLegend scope={scope} />
    </Paper>
  )
}

export default WeeklyChart
