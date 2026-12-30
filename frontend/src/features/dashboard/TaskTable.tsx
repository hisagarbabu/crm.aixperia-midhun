import Paper from '@mui/material/Paper'
import DataTable, { type Column } from '../../components/ui/DataTable'
import { useWorkspace } from '../../hooks/useWorkspace'
import type { Task } from '../workspace/types'

const MAX_SHOWN = 25

interface TaskTableProps {
  title: string
  tasks: Task[]
  /** The last column. */
  dateColumn: Column<Task>
}

const TaskTable = ({ title, tasks, dateColumn }: TaskTableProps) => {
  const { personName, projectName } = useWorkspace()
  return (
    <Paper component="section">
      <h3>{title}</h3>
      <DataTable
        rows={tasks.slice(0, MAX_SHOWN)}
        empty="None. Good."
        columns={[
          {
            key: 'title',
            label: 'Task',
            cell: (t) => (
              <>
                {t.title}
                <small className="note">{projectName(t)}</small>
              </>
            ),
          },
          { key: 'who', label: 'Person', cell: (t) => personName(t.personId) },
          dateColumn,
        ]}
      />
    </Paper>
  )
}

export default TaskTable
