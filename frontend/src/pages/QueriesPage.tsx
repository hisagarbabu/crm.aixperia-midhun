import Button from '@mui/material/Button'
import Paper from '@mui/material/Paper'
import { useState } from 'react'
import Field from '../components/ui/Field'
import Kpis from '../components/ui/Kpis'
import { Empty } from '../components/ui/labels'
import SelectInput from '../components/ui/SelectInput'
import TextInput from '../components/ui/TextInput'
import TicketCard from '../features/tickets/TicketCard'
import TicketForm from '../features/tickets/TicketForm'
import type { Ticket } from '../features/workspace/types'
import { useNavigation } from '../hooks/useNavigation'
import { useWorkspace } from '../hooks/useWorkspace'
import { downloadCsv } from '../utils/csv'
import { today } from '../utils/dates'
import { teamInfo } from '../utils/teams'
import { averageDays, byUrgency, isResolved, isTicketLate } from '../utils/work'

const MAX_SHOWN = 100

const QueriesPage = () => {
  const { tickets, ticketList, people, me, scope, inScope, personName } = useWorkspace()
  const { target } = useNavigation()
  const openId = target.get('ticket') ?? ''
  const [show, setShow] = useState(openId ? 'all' : 'open')
  const [find, setFind] = useState(tickets[openId]?.no ?? '')

  const isUnassigned = (q: Ticket) => !isResolved(q) && !people[q.personId]?.active
  const filters: Record<string, (q: Ticket) => boolean> = {
    open: (q) => !isResolved(q),
    late: isTicketLate,
    none: isUnassigned,
    mine: (q) => !!me && q.personId === me && !isResolved(q),
    done: isResolved,
    all: () => true,
  }

  const all = ticketList.filter((q) => inScope(q.team))
  const waiting = all.filter((q) => !isResolved(q))
  const late = waiting.filter(isTicketLate).length
  const unassigned = waiting.filter(isUnassigned).length
  const words = find.trim().toLowerCase()
  const shown = all
    .filter(
      (q) =>
        filters[show](q) &&
        [q.no, q.subscriber, q.title, q.details].join(' ').toLowerCase().includes(words),
    )
    .sort(byUrgency)

  const exportCsv = () =>
    downloadCsv(`queries-${scope || 'all'}-${today()}.csv`, [
      ['Ticket', 'Raised', 'Subscriber', 'Query', 'Details', 'Type', 'Received by', 'Team', 'Assigned to', 'Priority', 'Status', 'Resolve by', 'Resolved on', 'Resolution'],
      ...shown.map((q) => [q.no, q.date, q.subscriber, q.title, q.details, q.category, q.via, teamInfo(q.team).name, personName(q.personId, ''), q.priority, q.status, q.due, q.resolvedOn, q.resolution]),
    ])

  return (
    <>
      <Kpis
        items={[
          { label: 'To be resolved', value: waiting.length },
          { label: 'Overdue', value: late, alert: late > 0 },
          { label: 'Not assigned', value: unassigned, alert: unassigned > 0 },
          { label: 'Average days to resolve', value: averageDays(all) ?? '–' },
        ]}
      />
      <div className="grid g2 top-align">
        <TicketForm />
        <Paper>
          <div className="head">
            <h2>Queries</h2>
            <Button variant="outlined" onClick={exportCsv}>
              Export CSV
            </Button>
          </div>
          <div className="row gap-s">
            <Field label="Show">
              <SelectInput value={show} onChange={(e) => setShow(e.target.value)}>
                <option value="open">To be resolved</option>
                <option value="late">Overdue</option>
                <option value="none">Not assigned</option>
                {me && <option value="mine">Assigned to me</option>}
                <option value="done">Resolved</option>
                <option value="all">All</option>
              </SelectInput>
            </Field>
            <Field label="Search">
              <TextInput
                type="search"
                placeholder="Subscriber, query or ticket"
                value={find}
                onChange={(e) => setFind(e.target.value)}
              />
            </Field>
          </div>
          <div className="tasklist">
            {!shown.length && (
              <Empty>
                {all.length ? 'No queries match this view.' : 'No queries yet. Log the first one here.'}
              </Empty>
            )}
            {shown.slice(0, MAX_SHOWN).map((q) => (
              <TicketCard key={q.id} ticket={q} startOpen={q.id === openId} />
            ))}
          </div>
          {shown.length > MAX_SHOWN && (
            <p className="note">
              Showing the first {MAX_SHOWN} of {shown.length}. Search to find others.
            </p>
          )}
        </Paper>
      </div>
    </>
  )
}

export default QueriesPage
