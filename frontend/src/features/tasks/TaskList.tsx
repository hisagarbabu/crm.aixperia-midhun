import { useState } from 'react'
import ConfirmButton from '../../components/ui/ConfirmButton'
import { Empty } from '../../components/ui/labels'
import { Options } from '../../components/ui/options'
import SelectInput from '../../components/ui/SelectInput'
import { useWorkspace } from '../../hooks/useWorkspace'
import { useWorkspaceActions } from '../../hooks/useWorkspaceActions'
import { shortDate, showTime, today, weekStart } from '../../utils/dates'
import { TASK_STATUSES, finishedOn, isDone, isOverdue, round1, sum } from '../../utils/work'
import type { Person, Task } from '../workspace/types'

const MAX_SHOWN = 100

const openThenLatest = (a: Task, b: Task): number =>
  Number(isDone(a)) - Number(isDone(b)) || b.date.localeCompare(a.date) || b.start.localeCompare(a.start)

const TaskList = ({ person }: { person: Person }) => {
  const { taskList, me } = useWorkspace()
  const [show, setShow] = useState('open')
  const week = weekStart(today())

  const tasks = taskList.filter((t) => t.personId === person.id)
  const doneThisWeek = (t: Task) => isDone(t) && finishedOn(t) >= week
  const thisWeek = tasks.filter((t) => t.date >= week)
  const shown = tasks
    .filter((t) => {
      if (show === 'open') return !isDone(t)
      return show === 'all' || t.date >= week || doneThisWeek(t)
    })
    .sort(openThenLatest)

  return (
    <>
      <div className="head">
        <h2>{person.id === me ? 'My tasks' : person.name}</h2>
        <SelectInput fit aria-label="Show" value={show} onChange={(e) => setShow(e.target.value)}>
          <option value="open">Open</option>
          <option value="week">This week</option>
          <option value="all">All</option>
        </SelectInput>
      </div>
      <p className="note">
        {tasks.filter((t) => !isDone(t)).length} open · {tasks.filter(doneThisWeek).length} done this week ·{' '}
        {round1(sum(thisWeek, (t) => t.hours))} hours logged this week
      </p>
      <div className="tasklist">
        {!shown.length && <Empty>Nothing here.</Empty>}
        {shown.slice(0, MAX_SHOWN).map((t) => (
          <TaskItem key={t.id} task={t} />
        ))}
      </div>
      {shown.length > MAX_SHOWN && (
        <p className="note">
          Showing the latest {MAX_SHOWN} of {shown.length}.
        </p>
      )}
    </>
  )
}

const TaskItem = ({ task }: { task: Task }) => {
  const { projectName } = useWorkspace()
  const { update, remove } = useWorkspaceActions()

  return (
    <div className={`task${isDone(task) ? ' done' : ''}`}>
      <div className="t">{task.title}</div>
      <div className="a">
        <SelectInput
          fit
          className="st"
          aria-label="Status"
          value={task.status}
          onChange={(e) => update('tasks', task.id, { status: e.target.value })}
        >
          <Options of={TASK_STATUSES} />
        </SelectInput>
        <ConfirmButton onConfirm={() => remove('tasks', task.id)}>Delete</ConfirmButton>
      </div>
      <div className="m">
        <span>
          {projectName(task)}
          {task.stageName && ` · ${task.stageName}`}
        </span>
        <span>
          {shortDate(task.date)}
          {task.start && ` · ${showTime(task.start)}–${showTime(task.end)}`}
        </span>
        <span>{task.hours} h</span>
        <span className={`pri-${task.priority}`}>{task.priority}</span>
        {task.due && (
          <span className={isOverdue(task) ? 'late' : undefined}>Due {shortDate(task.due)}</span>
        )}
        {task.note && <span>{task.note}</span>}
      </div>
    </div>
  )
}

export default TaskList
