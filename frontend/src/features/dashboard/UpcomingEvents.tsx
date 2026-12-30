import Paper from '@mui/material/Paper'
import DataTable from '../../components/ui/DataTable'
import LinkButton from '../../components/ui/LinkButton'
import { useNavigation } from '../../hooks/useNavigation'
import { useWorkspace } from '../../hooks/useWorkspace'
import { addDays, dayDate, showTime, today } from '../../utils/dates'
import { teamInfo } from '../../utils/teams'
import { byStart } from '../../utils/work'

const MAX_SHOWN = 12

/** person: shows only events they attend, if set. */
const UpcomingEvents = ({ person }: { person: string }) => {
  const { eventList, eventInScope, personName } = useWorkspace()
  const { show } = useNavigation()
  const from = today()
  const until = addDays(from, 6)
  const rows = eventList
    .filter(
      (e) =>
        !e.cancelled &&
        e.date >= from &&
        e.date <= until &&
        eventInScope(e) &&
        (!person || e.who.includes(person)),
    )
    .sort(byStart)

  return (
    <Paper component="section" className="gap">
      <h3>Meetings and trainings, next 7 days</h3>
      <DataTable
        rows={rows.slice(0, MAX_SHOWN)}
        empty="Nothing scheduled in the next 7 days."
        columns={[
          {
            key: 'when',
            label: 'When',
            cell: (e) => (
              <>
                {dayDate(e.date)}
                <small className="note">
                  {showTime(e.start)}–{showTime(e.end)}
                </small>
              </>
            ),
          },
          {
            key: 'title',
            label: 'Event',
            cell: (e) => (
              <>
                <LinkButton onClick={() => show('calendar', { day: e.date })}>{e.title}</LinkButton>
                <small className="note">{e.type}</small>
              </>
            ),
          },
          { key: 'team', label: 'Team', cell: (e) => teamInfo(e.team).name },
          { key: 'who', label: 'Attending', cell: (e) => e.who.map((id) => personName(id)).join(', ') || '–' },
        ]}
      />
    </Paper>
  )
}

export default UpcomingEvents
