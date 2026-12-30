import Button from '@mui/material/Button'
import Paper from '@mui/material/Paper'
import { useState } from 'react'
import AccessPicker from '../../components/AccessPicker'
import ConfirmButton from '../../components/ui/ConfirmButton'
import Kpis from '../../components/ui/Kpis'
import { Pill } from '../../components/ui/labels'
import { useUnsavedChanges } from '../../hooks/useUnsavedChanges'
import { useWorkspace } from '../../hooks/useWorkspace'
import { useWorkspaceActions } from '../../hooks/useWorkspaceActions'
import {
  addDays,
  addWorkdays,
  countWorkdays,
  daysLeft,
  holidays,
  nextWorkday,
  shortDate,
  today,
} from '../../utils/dates'
import { percent, standardSchedule, teamInfo } from '../../utils/teams'
import { plannedDays, projectHealth, round1, sum } from '../../utils/work'
import type { Project, Stage } from '../workspace/types'
import Gantt from './Gantt'
import ProjectFields from './ProjectFields'
import StagesTable from './StagesTable'

export type ProjectEdits = Partial<Omit<Project, 'id' | 'team' | 'status' | 'internal' | 'sample'>>

const LEGEND = [
  ['--strip', 'Aixperia'],
  ['--t2', 'Client or partner'],
  ['--ok', 'Done'],
  ['--acc', 'Today'],
  ['--bad', 'Target date'],
]

const isInvalid = (s: Stage): boolean => !s.stage.trim() || !s.start || !s.end || s.end < s.start

const ProjectDetail = ({ project, onBack }: { project: Project; onBack: () => void }) => {
  const { taskList, isAdmin } = useWorkspace()
  const { update, remove } = useWorkspaceActions()
  // Only the edited fields, so other people's saves still show in the rest.
  const [edits, setEdits] = useState<ProjectEdits>({})
  const [message, setMessage] = useState('')
  const dirty = Object.keys(edits).length > 0
  useUnsavedChanges(dirty)

  const draft: Project = { ...project, ...edits }
  const team = teamInfo(project.team)
  const off = holidays(draft.daysOff)
  const logged = taskList.filter((t) => t.projectId === project.id)
  const health = projectHealth(draft)
  const left = daysLeft(draft.deliveryDate)

  const edit = (change: ProjectEdits) => {
    setEdits((old) => ({ ...old, ...change }))
    setMessage('')
  }
  const setStages = (schedule: Stage[]) => edit({ schedule })

  const save = async () => {
    if (!draft.name.trim()) {
      setMessage('The project needs a name.')
      return
    }
    if (draft.schedule.some(isInvalid)) {
      setMessage('Every stage needs a name, a start date and an end date after it.')
      return
    }
    if (await update('projects', project.id, edits, 'Project saved')) setEdits({})
  }

  const addStage = () => {
    const last = draft.schedule.reduce((latest, s) => (s.end > latest ? s.end : latest), '')
    const start = nextWorkday(last ? addDays(last, 1) : draft.startDate || today(), off)
    const id = `st${Date.now().toString(36)}`
    setStages([
      ...draft.schedule,
      { id, stage: 'New stage', by: 'inhouse', start, days: 1, end: start, status: 'Not started' },
    ])
  }
  // Moves the whole plan to the project's start date, keeping the gaps between stages.
  const replan = () => {
    if (!draft.schedule.length || !draft.startDate) {
      setMessage('Set a start date and add stages first.')
      return
    }
    const first = draft.schedule.map((s) => s.start).filter(Boolean).sort()[0] ?? draft.startDate
    setStages(
      draft.schedule.map((s) => {
        const start = addWorkdays(draft.startDate, Math.max(1, countWorkdays(first, s.start, off)), off)
        return { ...s, start, end: addWorkdays(start, s.days, off) }
      }),
    )
  }
  const loadStandard = () =>
    setStages(standardSchedule(project.team, draft.startDate || today(), off))
  const deleteProject = async () => {
    if (await remove('projects', project.id)) onBack()
  }

  return (
    <>
      <div className="row gap center">
        <div className="grow">
          {dirty ? (
            <ConfirmButton onConfirm={onBack} sure="Unsaved changes. Click again to leave">
              ← All projects
            </ConfirmButton>
          ) : (
            <Button variant="outlined" size="small" onClick={onBack}>
              ← All projects
            </Button>
          )}
          <h2 className="big">{draft.name || 'Untitled project'}</h2>
          <div className="note">
            {[project.team && team.name, draft.client, draft.manager && `Owner: ${draft.manager}`]
              .filter(Boolean)
              .join(' · ')}
          </div>
        </div>
        <div className="fit">
          <Pill kind={health.kind}>{health.label}</Pill>
        </div>
      </div>

      <Kpis
        items={[
          { label: team.dateLabel, value: shortDate(draft.deliveryDate) || 'Not set' },
          {
            label: 'Schedule ends',
            value: shortDate(health.ends) || '–',
            alert: !!draft.deliveryDate && health.ends > draft.deliveryDate,
          },
          {
            label: 'Days left',
            value: left ?? '–',
            alert: left !== null && left < 0 && project.status !== 'Completed',
          },
          { label: 'Schedule done', value: percent(health.progress) },
          { label: 'Working days planned', value: plannedDays(draft) || '–' },
          { label: 'Stages behind', value: health.behind, alert: health.behind > 0 },
          { label: 'Stages', value: draft.schedule.length },
          { label: 'Hours logged', value: round1(sum(logged, (t) => t.hours)) },
        ]}
      />

      <Paper component="section" className="gap">
        <h3>Project details</h3>
        <ProjectFields draft={draft} disabled={!isAdmin} onEdit={edit} />
      </Paper>

      {isAdmin && !project.internal && (
        <Paper component="section" className="gap">
          <AccessPicker value={draft.access} onChange={(access) => edit({ access })} />
        </Paper>
      )}

      <Paper component="section" className="gap">
        <h3>Schedule</h3>
        <Gantt project={draft} off={off} />
        <div className="legend">
          {LEGEND.map(([color, label]) => (
            <span key={color}>
              <i style={{ background: `var(${color})` }} />
              {label}
            </span>
          ))}
        </div>
      </Paper>

      <Paper component="section">
        <h3>{isAdmin ? 'Edit schedule' : 'Stages'}</h3>
        {isAdmin && (
          <p className="note">
            Change a start date or the working days and the end date moves to match, skipping Sundays and
            holidays.
          </p>
        )}
        <StagesTable stages={draft.schedule} off={off} logged={logged} readOnly={!isAdmin} onChange={setStages} />
        {isAdmin && (
          <>
            <div className="actions">
              <Button variant="outlined" onClick={addStage}>
                Add stage
              </Button>
              {team.stages.length > 0 && (
                <ConfirmButton size="medium" sure="This replaces the stages. Click again" onConfirm={loadStandard}>
                  Load standard schedule
                </ConfirmButton>
              )}
              <Button variant="outlined" onClick={replan}>
                Re-plan from start date
              </Button>
              {!logged.length && !project.internal && (
                <ConfirmButton size="medium" sure="Delete this project?" onConfirm={deleteProject}>
                  Delete project
                </ConfirmButton>
              )}
            </div>
            <div className="savebar">
              <span className={message ? 'late' : 'note'}>
                {message || (dirty ? 'Unsaved changes' : 'All changes saved')}
              </span>
              <Button disabled={!dirty} onClick={save}>
                Save changes
              </Button>
            </div>
          </>
        )}
      </Paper>
    </>
  )
}

export default ProjectDetail
