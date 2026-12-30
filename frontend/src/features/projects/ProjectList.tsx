import Button from '@mui/material/Button'
import Paper from '@mui/material/Paper'
import { useState } from 'react'
import DataTable, { type Column } from '../../components/ui/DataTable'
import { Pill, Progress } from '../../components/ui/labels'
import LinkButton from '../../components/ui/LinkButton'
import SelectInput from '../../components/ui/SelectInput'
import { useWorkspace } from '../../hooks/useWorkspace'
import { useWorkspaceActions } from '../../hooks/useWorkspaceActions'
import { shortDate } from '../../utils/dates'
import { teamInfo } from '../../utils/teams'
import { projectHealth, round1, sum, type ProjectHealth } from '../../utils/work'
import type { Project } from '../workspace/types'

type Row = Project & { health: ProjectHealth; hours: number }

const ProjectList = ({ onOpen }: { onOpen: (id: string) => void }) => {
  const { scope, projectList, taskList, inScope, isAdmin } = useWorkspace()
  const { update } = useWorkspaceActions()
  const [status, setStatus] = useState('Active')

  const rows: Row[] = projectList
    .filter((p) => inScope(p.team) && (!status || p.status === status))
    .map((p) => ({
      ...p,
      health: projectHealth(p),
      hours: round1(sum(taskList.filter((t) => t.projectId === p.id), (t) => t.hours)),
    }))

  const describe = (p: Project) =>
    [!scope && p.team && teamInfo(p.team).name, p.client, p.details.stage || p.details.phase]
      .filter(Boolean)
      .join(' · ')

  const columns: Column<Row>[] = [
    {
      key: 'name',
      label: 'Project',
      cell: (p) => (
        <>
          <LinkButton onClick={() => onOpen(p.id)}>{p.name}</LinkButton>
          <small className="note">{describe(p)}</small>
        </>
      ),
    },
    { key: 'date', label: teamInfo(scope).dateLabel, cell: (p) => shortDate(p.deliveryDate) || 'Not set' },
    {
      key: 'health',
      label: 'Schedule',
      cell: (p) => (
        <>
          <Pill kind={p.health.kind}>{p.health.label}</Pill>
          {p.schedule.length > 0 && <Progress value={p.health.progress} />}
        </>
      ),
    },
    { key: 'hours', label: 'Hours', numeric: true, cell: (p) => p.hours },
  ]
  if (isAdmin) {
    columns.push({
      key: 'change',
      label: 'Change',
      cell: (p) => {
        // A deal completes through its stage, and internal work stays open.
        if (p.team === 'sales' || p.internal) return p.status
        const next = p.status === 'Completed' ? 'Active' : 'Completed'
        return (
          <Button variant="outlined" size="small" onClick={() => update('projects', p.id, { status: next })}>
            {next === 'Active' ? 'Reopen' : 'Mark completed'}
          </Button>
        )
      },
    })
  }

  return (
    <Paper>
      <div className="head">
        <h2>{teamInfo(scope).listName}</h2>
        <SelectInput fit aria-label="Show projects" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option>Active</option>
          <option>Completed</option>
          <option value="">All</option>
        </SelectInput>
      </div>
      <DataTable rows={rows} columns={columns} empty="No projects here yet." />
    </Paper>
  )
}

export default ProjectList
