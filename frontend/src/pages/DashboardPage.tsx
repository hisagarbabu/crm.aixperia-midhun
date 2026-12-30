import Button from '@mui/material/Button'
import { useState } from 'react'
import Field from '../components/ui/Field'
import Kpis from '../components/ui/Kpis'
import { PeopleOptions } from '../components/ui/options'
import SelectInput from '../components/ui/SelectInput'
import CompletionRates from '../features/dashboard/CompletionRates'
import Deliveries from '../features/dashboard/Deliveries'
import OpenQueries from '../features/dashboard/OpenQueries'
import PeopleTable from '../features/dashboard/PeopleTable'
import ProjectHours from '../features/dashboard/ProjectHours'
import Renewals from '../features/dashboard/Renewals'
import TaskTable from '../features/dashboard/TaskTable'
import TeamFigures from '../features/dashboard/TeamFigures'
import UpcomingEvents from '../features/dashboard/UpcomingEvents'
import WeeklyChart from '../features/dashboard/WeeklyChart'
import { useWorkspace } from '../hooks/useWorkspace'
import { downloadCsv } from '../utils/csv'
import { addDays, shortDate, today } from '../utils/dates'
import { TEAMS, percent, teamInfo } from '../utils/teams'
import { byStart, isOverdue, taskStats } from '../utils/work'

/** The first day of the period, or '' for all time. */
const startOf = (period: string): string => {
  if (period === 'all') return ''
  return period === 'month' ? `${today().slice(0, 8)}01` : addDays(today(), 1 - Number(period))
}

const DashboardPage = () => {
  const workspace = useWorkspace()
  const { scope, inScope, features, projects, projectList, taskList, teamPeople } = workspace
  const { teamOf, personName, projectName } = workspace
  const [period, setPeriod] = useState('30')
  const [person, setPerson] = useState('')
  const [project, setProject] = useState('')

  const since = startOf(period)
  const scopeTasks = taskList.filter((t) => inScope(teamOf(t)))
  const allTime = scopeTasks.filter(
    (t) => (!person || t.personId === person) && (!project || t.projectId === project),
  )
  const tasks = allTime.filter((t) => t.date >= since)
  const stats = taskStats(tasks)
  const teams = TEAMS.filter((t) => inScope(t.id))
  const workedOn = new Set(scopeTasks.map((t) => t.projectId))
  const projectChoices = projectList.filter((p) => inScope(p.team) || workedOn.has(p.id))

  const teamName = scope ? teamInfo(scope).name : 'The team'
  const subject = person ? personName(person) : teamName
  const headline = stats.count
    ? [
        subject,
        project ? ` on ${projects[project]?.name}` : '',
        ` finished ${stats.done} of ${stats.count} tasks (${percent(stats.rate)})`,
        stats.done ? `, ${percent(stats.onTime)} of them on time` : '',
        stats.overdue ? `, with ${stats.overdue} overdue` : '',
        '.',
      ].join('')
    : 'No tasks logged in this period yet.'

  const exportCsv = () =>
    downloadCsv(`tasks-${scope || 'all'}-${today()}.csv`, [
      ['Date', 'Start', 'End', 'Person', 'Team', 'Task', 'Project', 'Stage', 'Hours', 'Priority', 'Status', 'Due', 'Completed on', 'Notes'],
      ...tasks.toSorted(byStart).map((t) => [t.date, t.start, t.end, personName(t.personId), teamInfo(teamOf(t)).name, t.title, projectName(t), t.stageName, t.hours, t.priority, t.status, t.due, t.doneOn, t.note]),
    ])

  return (
    <>
      <div className="row gap">
        <Field label="Period">
          <SelectInput value={period} onChange={(e) => setPeriod(e.target.value)}>
            <option value="7">Last 7 days</option>
            <option value="30">Last 30 days</option>
            <option value="90">Last 90 days</option>
            <option value="month">This month</option>
            <option value="all">All time</option>
          </SelectInput>
        </Field>
        <Field label="Person">
          <SelectInput value={person} onChange={(e) => setPerson(e.target.value)}>
            <option value="">Everyone</option>
            <PeopleOptions people={teamPeople} />
          </SelectInput>
        </Field>
        <Field label="Project">
          <SelectInput value={project} onChange={(e) => setProject(e.target.value)}>
            <option value="">All projects</option>
            {projectChoices.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </SelectInput>
        </Field>
        <Button variant="outlined" className="fit" onClick={exportCsv}>
          Export CSV
        </Button>
      </div>

      <h2>{headline}</h2>
      <Kpis
        items={[
          { label: 'Tasks logged', value: stats.count },
          { label: 'Completed', value: stats.done },
          { label: 'Completion rate', value: percent(stats.rate) },
          { label: 'On-time rate', value: percent(stats.onTime) },
          { label: 'Hours logged', value: stats.hours },
          { label: 'Weighted score', value: stats.score },
          { label: 'Overdue', value: stats.overdue, alert: stats.overdue > 0 },
          { label: 'Blocked', value: stats.blocked, alert: stats.blocked > 0 },
        ]}
      />

      <div className="grid g2 gap">
        <CompletionRates tasks={tasks} person={person} teams={teams} />
        <WeeklyChart tasks={allTime} teams={teams} />
      </div>
      <TeamFigures teams={teams} />
      <Deliveries project={project} />
      {features.crm && <Renewals person={person} />}
      {features.calendar && <UpcomingEvents person={person} />}
      {features.queries && <OpenQueries person={person} since={since} />}
      <ProjectHours tasks={tasks} teams={teams} />
      <PeopleTable tasks={tasks} person={person} />
      <div className="grid g2">
        <TaskTable
          title="Overdue tasks"
          tasks={allTime.filter(isOverdue).sort((a, b) => a.due.localeCompare(b.due))}
          dateColumn={{ key: 'due', label: 'Due', cell: (t) => shortDate(t.due), late: () => true }}
        />
        <TaskTable
          title="Blocked tasks"
          tasks={allTime.filter((t) => t.status === 'Blocked')}
          dateColumn={{ key: 'since', label: 'Since', cell: (t) => shortDate(t.date) }}
        />
      </div>
    </>
  )
}

export default DashboardPage
