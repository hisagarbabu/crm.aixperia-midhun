import Button from '@mui/material/Button'
import Paper from '@mui/material/Paper'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import PeoplePicker from '../../components/PeoplePicker'
import Field from '../../components/ui/Field'
import { Empty } from '../../components/ui/labels'
import { Options, TeamOptions } from '../../components/ui/options'
import SelectInput from '../../components/ui/SelectInput'
import TextInput from '../../components/ui/TextInput'
import type { ValueEvent } from '../../hooks/useForm'
import { useWorkspace } from '../../hooks/useWorkspace'
import { useWorkspaceActions } from '../../hooks/useWorkspaceActions'
import { addDays, clock, minutes, parseDay, shortDate, showTime } from '../../utils/dates'
import { TEAMS } from '../../utils/teams'
import { byStart } from '../../utils/work'
import type { CalendarEvent } from '../workspace/types'

const EVENT_TYPES = ['Meeting', 'Training']
const MAX_REPEATS = 60
const MAX_CLASHES_SHOWN = 3
const REPEAT_DAYS: Record<string, number> = { day: 1, week: 7, fortnight: 14 }

type Fields = Omit<CalendarEvent, 'id' | 'sample' | 'series' | 'cancelled'>

const fieldsOf = ({ type, team, title, date, start, end, who, projectId, client, place, note }: Fields): Fields => ({
  type, team, title, date, start, end, who, projectId, client, place, note,
})

/** Every date of a repeat, up to and including `until`. Daily events skip Sundays. */
const repeatDates = (date: string, repeat: string, until: string): string[] => {
  if (!repeat || !until) return [date]
  const dates: string[] = []
  for (let d = date; d <= until && dates.length < MAX_REPEATS; d = addDays(d, REPEAT_DAYS[repeat])) {
    if (repeat !== 'day' || parseDay(d).getDay() !== 0) dates.push(d)
  }
  return dates
}

interface EventFormProps {
  /** The event to edit, or null to add one. */
  id: string | null
  /** The day chosen in the month. A new event starts on it. */
  day: string
  /** Called with the date after saving, or without one when editing stops. */
  onDone: (savedOn?: string) => void
}

const EventForm = ({ id, day, onDone }: EventFormProps) => {
  const { events, scope } = useWorkspace()
  const box = useRef<HTMLDivElement>(null)
  const old = id ? events[id] : null

  useEffect(() => {
    if (id) box.current?.scrollIntoView({ block: 'start' })
  }, [id])

  const blank: Fields = {
    type: 'Meeting',
    team: scope || TEAMS[0].id,
    title: '',
    date: day,
    start: '',
    end: '',
    who: [],
    projectId: '',
    client: '',
    place: '',
    note: '',
  }

  if (id && !old) {
    return (
      <Paper>
        <Empty>This event was deleted.</Empty>
        <Button variant="outlined" onClick={() => onDone()}>
          Schedule another
        </Button>
      </Paper>
    )
  }
  return (
    <Paper ref={box}>
      <h2>{id ? 'Edit this event' : 'Schedule a meeting or training'}</h2>
      <EventFields id={id} day={day} initial={old ? fieldsOf(old) : blank} onDone={onDone} />
    </Paper>
  )
}

const EventFields = ({ id, day, initial, onDone }: EventFormProps & { initial: Fields }) => {
  const { eventList, projects, projectList, people, activePeople } = useWorkspace()
  const { send, update } = useWorkspaceActions()
  const [form, setForm] = useState<Fields>(initial)
  const [repeat, setRepeat] = useState('')
  const [until, setUntil] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  // Choosing a day in the month fills the date of a new event.
  const [lastDay, setLastDay] = useState(day)
  if (day !== lastDay) {
    setLastDay(day)
    if (!id) setForm({ ...form, date: day })
  }

  const edit = (change: Partial<Fields>) => {
    setForm((old) => ({ ...old, ...change }))
    setError('')
  }
  const bind = (key: Exclude<keyof Fields, 'who'>) => ({
    value: form[key],
    onChange: (e: ValueEvent) => edit({ [key]: e.target.value }),
  })
  const suggestEnd = () => {
    const start = minutes(form.start)
    // Not for the last hour of the day, when an hour later is tomorrow.
    if (start !== null && !form.end && start < 23 * 60) edit({ end: clock(start + 60) })
  }

  const dates = form.date ? repeatDates(form.date, repeat, until) : []
  const overlaps = (e: CalendarEvent) =>
    e.id !== id && !e.cancelled && dates.includes(e.date) && e.start < form.end && e.end > form.start
  const clashes =
    form.start && form.end
      ? eventList
          .filter(overlaps)
          .sort(byStart)
          .flatMap((e) =>
            e.who
              .filter((person) => form.who.includes(person) && people[person])
              .map((person) => `${people[person].name} already has “${e.title}” on ${shortDate(e.date)} at ${showTime(e.start)}`),
          )
      : []
  const linkable = projectList.filter(
    (p) => p.id === form.projectId || (p.status !== 'Completed' && !p.internal),
  )

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    if (form.end <= form.start) {
      setError('The end time must be after the start time.')
      return
    }
    if (repeat && (!until || until < form.date || !dates.length)) {
      setError('Choose the date the repeat ends.')
      return
    }
    setBusy(true)
    let saved: boolean
    if (id) {
      saved = await update('events', id, form, 'Event saved')
    } else {
      const { date: _date, ...fields } = form
      const done = dates.length > 1 ? `${dates.length} events added` : 'Added to the calendar'
      saved = await send('POST', '/events', { ...fields, dates }, done)
    }
    setBusy(false)
    if (!saved) return
    if (!id) {
      setForm({ ...initial, team: form.team, date: dates[0] })
      setRepeat('')
      setUntil('')
    }
    onDone(dates[0])
  }

  return (
    <form className="form" onSubmit={submit} autoComplete="off">
      <Field label="Type">
        <SelectInput {...bind('type')}>
          <Options of={EVENT_TYPES} />
        </SelectInput>
      </Field>
      <Field label="Organised by">
        <SelectInput {...bind('team')}>
          <TeamOptions />
        </SelectInput>
      </Field>
      <Field wide label="Title">
        <TextInput required maxLength={120} placeholder="e.g. Weekly review" {...bind('title')} />
      </Field>
      <Field wide label="Date">
        <TextInput type="date" required {...bind('date')} />
      </Field>
      <Field label="Start time">
        <TextInput type="time" required {...bind('start')} onBlur={suggestEnd} />
      </Field>
      <Field label="End time">
        <TextInput type="time" required {...bind('end')} />
      </Field>
      <div className="wide">
        <span className="label">Who should attend</span>
        <PeoplePicker people={activePeople} value={form.who} onChange={(who) => edit({ who })} />
      </div>
      <Field wide label="Project (optional)">
        <SelectInput
          value={form.projectId}
          onChange={(e) =>
            edit({ projectId: e.target.value, client: form.client || projects[e.target.value]?.client || '' })
          }
        >
          <option value="">No project</option>
          {linkable.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </SelectInput>
      </Field>
      <Field label="Client or subscriber (optional)">
        <TextInput maxLength={80} {...bind('client')} />
      </Field>
      <Field label="Place or meeting link (optional)">
        <TextInput maxLength={300} {...bind('place')} />
      </Field>
      <Field wide label="Agenda or notes (optional)">
        <TextInput multiline maxLength={2000} {...bind('note')} />
      </Field>
      {!id && (
        <Field label="Repeat">
          <SelectInput value={repeat} onChange={(e) => setRepeat(e.target.value)}>
            <option value="">Does not repeat</option>
            <option value="day">Every working day</option>
            <option value="week">Every week</option>
            <option value="fortnight">Every 2 weeks</option>
          </SelectInput>
        </Field>
      )}
      {repeat && (
        <Field label="Repeat until">
          <TextInput type="date" required value={until} onChange={(e) => setUntil(e.target.value)} />
        </Field>
      )}
      {clashes.length > 0 && (
        <p className="wide late" role="status">
          {clashes.slice(0, MAX_CLASHES_SHOWN).join('. ')}
          {clashes.length > MAX_CLASHES_SHOWN && `, and ${clashes.length - MAX_CLASHES_SHOWN} more clashes`}. You
          can still save.
        </p>
      )}
      <div className="wide actions">
        <Button type="submit" disabled={busy}>
          {id ? 'Save changes' : 'Add to calendar'}
        </Button>
        {id && (
          <Button variant="outlined" onClick={() => onDone()}>
            Stop editing
          </Button>
        )}
        <span className="late">{error}</span>
      </div>
    </form>
  )
}

export default EventForm
