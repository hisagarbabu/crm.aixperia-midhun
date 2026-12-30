import Paper from '@mui/material/Paper'
import { useState } from 'react'
import DataTable, { type Sort } from '../../components/ui/DataTable'
import { TeamTag } from '../../components/ui/labels'
import { useWorkspace } from '../../hooks/useWorkspace'
import { percent } from '../../utils/teams'
import { taskStats } from '../../utils/work'
import type { Person, Task } from '../workspace/types'

type Row = Person & ReturnType<typeof taskStats>

const TEXT_COLUMNS = ['name', 'team']

const compare = (a: Row, b: Row, key: string): number => {
  const x = a[key as keyof Row]
  const y = b[key as keyof Row]
  return typeof x === 'string' ? x.localeCompare(String(y)) : Number(x) - Number(y)
}

/** person: shows only this one, if set. */
const PeopleTable = ({ tasks, person }: { tasks: Task[]; person: string }) => {
  const { teamPeople } = useWorkspace()
  const [sort, setSort] = useState<Sort>({ key: 'score', direction: -1 })
  const rows: Row[] = teamPeople
    .filter((p) => !person || p.id === person)
    .map((p) => ({ ...p, ...taskStats(tasks.filter((t) => t.personId === p.id)) }))
    .sort((a, b) => sort.direction * compare(a, b, sort.key))

  const sortBy = (key: string) => {
    const reversed = sort.direction === 1 ? -1 : 1
    const first = TEXT_COLUMNS.includes(key) ? 1 : -1
    setSort({ key, direction: sort.key === key ? reversed : first })
  }

  return (
    <Paper component="section" className="gap">
      <h3>People</h3>
      <p className="note">
        Score counts finished tasks weighted by priority: High 3, Medium 2, Low 1. Click a column to sort.
      </p>
      <DataTable
        rows={rows}
        sort={sort}
        onSort={sortBy}
        empty="No people yet. Add them on the Team tab."
        columns={[
          {
            key: 'name',
            label: 'Name',
            cell: (r) => (
              <>
                <b>{r.name}</b>
                <small className="note">{r.title}</small>
              </>
            ),
          },
          { key: 'team', label: 'Team', cell: (r) => <TeamTag team={r.team} /> },
          { key: 'count', label: 'Tasks', numeric: true, cell: (r) => r.count },
          { key: 'done', label: 'Done', numeric: true, cell: (r) => r.done },
          { key: 'rate', label: 'Completion', numeric: true, cell: (r) => (r.count ? percent(r.rate) : '–') },
          { key: 'onTime', label: 'On time', numeric: true, cell: (r) => (r.done ? percent(r.onTime) : '–') },
          { key: 'hours', label: 'Hours', numeric: true, cell: (r) => r.hours },
          { key: 'score', label: 'Score', numeric: true, cell: (r) => r.score },
          {
            key: 'overdue',
            label: 'Overdue',
            numeric: true,
            cell: (r) => r.overdue,
            late: (r) => r.overdue > 0,
          },
        ]}
      />
    </Paper>
  )
}

export default PeopleTable
