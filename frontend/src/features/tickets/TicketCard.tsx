import Button from '@mui/material/Button'
import { useState } from 'react'
import ConfirmButton from '../../components/ui/ConfirmButton'
import Field from '../../components/ui/Field'
import { Options, TeamOptions } from '../../components/ui/options'
import SelectInput from '../../components/ui/SelectInput'
import TextInput from '../../components/ui/TextInput'
import { useWorkspace } from '../../hooks/useWorkspace'
import { useWorkspaceActions } from '../../hooks/useWorkspaceActions'
import { shortDate } from '../../utils/dates'
import { TICKET_STATUSES, isResolved, isTicketLate } from '../../utils/work'
import type { Ticket } from '../workspace/types'
import AssigneeOptions from './AssigneeOptions'

const TicketCard = ({ ticket, startOpen }: { ticket: Ticket; startOpen: boolean }) => {
  const { people, personName } = useWorkspace()
  const { update, remove, say } = useWorkspaceActions()
  // Null until it is edited, so other people's saves still show.
  const [draft, setDraft] = useState<string | null>(null)
  const resolution = draft ?? ticket.resolution
  const late = isTicketLate(ticket)
  const resolved = isResolved(ticket)
  const change = (fields: Partial<Ticket>) => update('tickets', ticket.id, fields)

  const resolve = async () => {
    if (!resolution.trim()) {
      say('Write how it was resolved first')
      return
    }
    if (await change({ resolution, status: 'Resolved' })) setDraft(null)
  }

  return (
    <div className={`tk${late ? ' od' : ''}`}>
      <div className="h">
        <b>{ticket.title}</b>
        <span className="note">{ticket.no}</span>
      </div>
      <div className="m">
        <span>{ticket.subscriber}</span>
        <span>{ticket.category}</span>
        <span className={`pri-${ticket.priority}`}>{ticket.priority}</span>
        <span>Raised {shortDate(ticket.date)}</span>
        {resolved && <span>Resolved {shortDate(ticket.resolvedOn)}</span>}
        {!resolved && ticket.due && (
          <span className={late ? 'late' : undefined}>Resolve by {shortDate(ticket.due)}</span>
        )}
      </div>
      <div className="c">
        <SelectInput aria-label="Status" value={ticket.status} onChange={(e) => change({ status: e.target.value })}>
          <Options of={TICKET_STATUSES} />
        </SelectInput>
        <SelectInput
          aria-label="Team"
          value={ticket.team}
          onChange={(e) => change({ team: e.target.value as Ticket['team'], personId: '' })}
        >
          <TeamOptions />
        </SelectInput>
        <SelectInput
          aria-label="Assigned to"
          value={people[ticket.personId] ? ticket.personId : ''}
          onChange={(e) => change({ personId: e.target.value })}
        >
          <AssigneeOptions team={ticket.team} current={ticket.personId} />
        </SelectInput>
      </div>
      <details open={startOpen || undefined}>
        <summary>{ticket.resolution ? 'Details and resolution' : 'Details'}</summary>
        <p>{ticket.details || 'No details added.'}</p>
        <p className="note">
          Received by {ticket.via || '–'}
          {people[ticket.loggedBy] && `, logged by ${personName(ticket.loggedBy)}`}
        </p>
        <Field label="Resolution">
          <TextInput
            multiline
            maxLength={2000}
            placeholder="How was it resolved?"
            value={resolution}
            onChange={(e) => setDraft(e.target.value)}
          />
        </Field>
        <div className="actions">
          <Button size="small" onClick={resolve}>
            {resolved ? 'Save resolution' : 'Save and mark resolved'}
          </Button>
          <ConfirmButton onConfirm={() => remove('tickets', ticket.id)}>Delete</ConfirmButton>
        </div>
      </details>
    </div>
  )
}

export default TicketCard
