import Paper from '@mui/material/Paper'
import DataTable from '../../components/ui/DataTable'
import LinkButton from '../../components/ui/LinkButton'
import { useNavigation } from '../../hooks/useNavigation'
import { useWorkspace } from '../../hooks/useWorkspace'
import { shortDate } from '../../utils/dates'
import { teamInfo } from '../../utils/teams'
import { averageDays, byUrgency, isResolved, isTicketLate } from '../../utils/work'

const MAX_SHOWN = 10

interface OpenQueriesProps {
  /** Shows only queries assigned to this person, if set. */
  person: string
  /** The first day of the period, for the resolved count. */
  since: string
}

const OpenQueries = ({ person, since }: OpenQueriesProps) => {
  const { ticketList, inScope, personName } = useWorkspace()
  const { show } = useNavigation()
  const all = ticketList.filter((q) => inScope(q.team) && (!person || q.personId === person))
  const open = all.filter((q) => !isResolved(q)).sort(byUrgency)
  const resolved = all.filter((q) => isResolved(q) && q.resolvedOn >= since)
  const average = averageDays(resolved)

  return (
    <Paper component="section" className="gap">
      <h3>Subscriber queries to be resolved</h3>
      <p className="note">
        {open.length} to be resolved, {open.filter(isTicketLate).length} overdue. {resolved.length} resolved in
        this period
        {average !== null && `, taking ${average} ${average === 1 ? 'day' : 'days'} on average`}.
      </p>
      <DataTable
        rows={open.slice(0, MAX_SHOWN)}
        empty="No queries waiting."
        columns={[
          {
            key: 'title',
            label: 'Query',
            cell: (q) => (
              <>
                <LinkButton onClick={() => show('queries', { ticket: q.id })}>{q.title}</LinkButton>
                <small className="note">{q.no}</small>
              </>
            ),
          },
          { key: 'subscriber', label: 'Subscriber', cell: (q) => q.subscriber },
          {
            key: 'who',
            label: 'Assigned to',
            cell: (q) => (
              <>
                {personName(q.personId, 'Not assigned')}
                <small className="note">{teamInfo(q.team).name}</small>
              </>
            ),
          },
          { key: 'status', label: 'Status', cell: (q) => q.status },
          { key: 'due', label: 'Resolve by', cell: (q) => shortDate(q.due), late: isTicketLate },
        ]}
      />
    </Paper>
  )
}

export default OpenQueries
