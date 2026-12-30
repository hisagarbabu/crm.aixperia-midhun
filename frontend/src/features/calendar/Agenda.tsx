import Button from '@mui/material/Button'
import ConfirmButton from '../../components/ui/ConfirmButton'
import { Empty, Pill, TeamTag } from '../../components/ui/labels'
import { useWorkspace } from '../../hooks/useWorkspace'
import { useWorkspaceActions } from '../../hooks/useWorkspaceActions'
import { dayDate, showTime } from '../../utils/dates'
import { teamInfo } from '../../utils/teams'
import type { CalendarEvent } from '../workspace/types'

const googleCalendarLink = (e: CalendarEvent): string => {
  const stamp = (time: string) => `${e.date}T${time}00`.replace(/[-:]/g, '')
  const query = new URLSearchParams({
    action: 'TEMPLATE',
    text: e.title,
    dates: `${stamp(e.start)}/${stamp(e.end)}`,
    ctz: Intl.DateTimeFormat().resolvedOptions().timeZone,
    details: e.note,
    location: e.place,
  })
  return `https://calendar.google.com/calendar/render?${query}`
}

interface AgendaProps {
  events: CalendarEvent[]
  empty: string
  /** Shows the date of each event. */
  dated?: boolean
  onEdit: (id: string) => void
}

const Agenda = ({ events, empty, dated = false, onEdit }: AgendaProps) => {
  if (!events.length) return <Empty>{empty}</Empty>
  return (
    <div className="agenda">
      {events.map((event) => (
        <AgendaItem key={event.id} event={event} dated={dated} onEdit={() => onEdit(event.id)} />
      ))}
    </div>
  )
}

interface AgendaItemProps {
  event: CalendarEvent
  dated: boolean
  onEdit: () => void
}

const AgendaItem = ({ event: e, dated, onEdit }: AgendaItemProps) => {
  const { projects, personName } = useWorkspace()
  const { update, send } = useWorkspaceActions()
  const path = `/events/${e.id}`

  return (
    <div className="ag">
      <div className="w">
        {showTime(e.start)}
        <small>to {showTime(e.end)}</small>
        {dated && <small>{dayDate(e.date)}</small>}
      </div>
      <div>
        <b className={e.cancelled ? 'x' : undefined}>{e.title}</b>{' '}
        {e.cancelled && <Pill kind="bad">Cancelled</Pill>}
        <div className="m">
          <TeamTag team={e.team}>{e.type}</TeamTag>{' '}
          {[teamInfo(e.team).name, e.client, projects[e.projectId]?.name].filter(Boolean).join(' · ')}
        </div>
        <div className="m">{e.who.map((id) => personName(id)).join(', ') || 'No attendees added'}</div>
        {e.place && (
          <div className="m">
            {/^https:\/\/\S+$/.test(e.place) ? (
              <a href={e.place} target="_blank" rel="noreferrer">
                Join or open link
              </a>
            ) : (
              e.place
            )}
          </div>
        )}
        {e.note && <div className="m pre">{e.note}</div>}
        <div className="actions">
          <Button variant="outlined" size="small" onClick={onEdit}>
            Edit
          </Button>
          <Button
            variant="outlined"
            size="small"
            onClick={() =>
              update('events', e.id, { cancelled: !e.cancelled }, e.cancelled ? 'Restored' : 'Cancelled')
            }
          >
            {e.cancelled ? 'Restore' : 'Cancel event'}
          </Button>
          <ConfirmButton onConfirm={() => send('DELETE', path, undefined, 'Deleted')}>Delete</ConfirmButton>
          {e.series && (
            <ConfirmButton onConfirm={() => send('DELETE', `${path}?following=true`, undefined, 'Deleted')}>
              Delete this and later
            </ConfirmButton>
          )}
          {!e.cancelled && (
            <a className="note" href={googleCalendarLink(e)} target="_blank" rel="noreferrer">
              Add to Google Calendar
            </a>
          )}
        </div>
      </div>
    </div>
  )
}

export default Agenda
