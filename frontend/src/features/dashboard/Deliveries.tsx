import Paper from '@mui/material/Paper'
import DataTable from '../../components/ui/DataTable'
import { Pill, Progress } from '../../components/ui/labels'
import LinkButton from '../../components/ui/LinkButton'
import { useNavigation } from '../../hooks/useNavigation'
import { useWorkspace } from '../../hooks/useWorkspace'
import { daysLeft, shortDate, today } from '../../utils/dates'
import { percent, teamInfo } from '../../utils/teams'
import { isDone, projectHealth } from '../../utils/work'

const MAX_STAGES = 2

/** project: shows only this one, if set. */
const Deliveries = ({ project }: { project: string }) => {
  const { projectList, inScope, scope, features } = useWorkspace()
  const { show } = useNavigation()
  const now = today()
  const rows = projectList
    .filter((p) => p.status !== 'Completed' && !p.internal && inScope(p.team) && (!project || p.id === project))
    .sort((a, b) => (a.deliveryDate || '9').localeCompare(b.deliveryDate || '9'))
    .map((p) => ({
      ...p,
      health: projectHealth(p),
      left: daysLeft(p.deliveryDate),
      current: p.schedule.filter((s) => !isDone(s) && s.start <= now && s.end >= now).map((s) => s.stage),
    }))

  return (
    <Paper component="section" className="gap">
      <h3>Active projects and target dates</h3>
      <DataTable
        rows={rows}
        empty="No active projects."
        columns={[
          {
            key: 'name',
            label: 'Project',
            cell: (p) => (
              <>
                {features.projects ? (
                  <LinkButton onClick={() => show('projects', { project: p.id })}>{p.name}</LinkButton>
                ) : (
                  <b>{p.name}</b>
                )}
                <small className="note">
                  {[!scope && teamInfo(p.team).name, p.client].filter(Boolean).join(' · ')}
                </small>
              </>
            ),
          },
          { key: 'date', label: 'Target date', cell: (p) => shortDate(p.deliveryDate) || 'Not set' },
          {
            key: 'left',
            label: 'Days left',
            numeric: true,
            cell: (p) => p.left ?? '–',
            late: (p) => p.left !== null && p.left < 0,
          },
          {
            key: 'progress',
            label: 'Progress',
            cell: (p) => (
              <>
                <Progress value={p.health.progress} />
                <small className="note">{percent(p.health.progress)}</small>
              </>
            ),
          },
          { key: 'status', label: 'Status', cell: (p) => <Pill kind={p.health.kind}>{p.health.label}</Pill> },
          {
            key: 'now',
            label: 'Now',
            cell: (p) => (
              <span className="note">
                {p.current.slice(0, MAX_STAGES).join(', ') || '–'}
                {p.current.length > MAX_STAGES && ` +${p.current.length - MAX_STAGES}`}
              </span>
            ),
          },
        ]}
      />
    </Paper>
  )
}

export default Deliveries
