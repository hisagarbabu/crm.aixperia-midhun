import Paper from '@mui/material/Paper'
import { useState } from 'react'
import Agenda from '../features/calendar/Agenda'
import EventForm from '../features/calendar/EventForm'
import MonthView from '../features/calendar/MonthView'
import { useNavigation } from '../hooks/useNavigation'
import { useWorkspace } from '../hooks/useWorkspace'
import { longDate, today } from '../utils/dates'
import { byStart } from '../utils/work'

const MAX_COMING_UP = 8

const isDay = (text: string | null): text is string => !!text && /^\d{4}-\d{2}-\d{2}$/.test(text)
const monthOf = (day: string): string => `${day.slice(0, 7)}-01`

const CalendarPage = () => {
  const { eventList, eventInScope, me } = useWorkspace()
  const { target } = useNavigation()
  const [day, setDay] = useState(() => {
    const asked = target.get('day')
    return isDay(asked) ? asked : today()
  })
  const [month, setMonth] = useState(monthOf(day))
  /** '' for all, 'mine', or an event type. */
  const [show, setShow] = useState('')
  const [editing, setEditing] = useState<string | null>(null)

  const shown = eventList
    .filter((e) => eventInScope(e) && (!show || (show === 'mine' ? e.who.includes(me) : e.type === show)))
    .sort(byStart)
  const comingUp = shown.filter((e) => e.date > day && e.date >= today() && !e.cancelled)

  const goTo = (next: string) => {
    setDay(next)
    setMonth(monthOf(next))
  }

  return (
    <>
      <MonthView
        events={shown}
        day={day}
        month={month}
        show={show}
        onDay={setDay}
        onMonth={setMonth}
        onToday={() => goTo(today())}
        onShow={setShow}
      />
      <div className="grid g2 top-align cal-parts">
        <EventForm
          key={editing ?? 'new'}
          id={editing}
          day={day}
          onDone={(savedOn) => {
            setEditing(null)
            if (savedOn) goTo(savedOn)
          }}
        />
        <Paper>
          <h2>{longDate(day)}</h2>
          <Agenda
            events={shown.filter((e) => e.date === day)}
            empty="Nothing scheduled on this day."
            onEdit={setEditing}
          />
          <h2 className="next">Coming up after this day</h2>
          <Agenda
            dated
            events={comingUp.slice(0, MAX_COMING_UP)}
            empty="Nothing else coming up."
            onEdit={setEditing}
          />
        </Paper>
      </div>
    </>
  )
}

export default CalendarPage
