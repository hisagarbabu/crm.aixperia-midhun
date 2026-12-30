import Button from '@mui/material/Button'
import Paper from '@mui/material/Paper'
import { useOutletContext } from 'react-router-dom'
import ConfirmButton from '../../components/ui/ConfirmButton'
import Kpis from '../../components/ui/Kpis'
import { Empty, Pill } from '../../components/ui/labels'
import type { LayoutContext } from '../../hooks/useUnsavedChanges'
import { useWorkspace } from '../../hooks/useWorkspace'
import { useWorkspaceActions } from '../../hooks/useWorkspaceActions'
import { customerState, followUpDue, needsRenewal } from '../../utils/crm'
import { fullDate, shortDate } from '../../utils/dates'
import { rupees } from '../../utils/teams'
import { byUrgency, isResolved } from '../../utils/work'
import type { Customer } from '../workspace/types'
import ContactLog from './ContactLog'
import CustomerForm from './CustomerForm'
import RenewForm from './RenewForm'

const MAX_QUERIES = 10

const CustomerDetail = ({ customer, onBack }: { customer: Customer; onBack: () => void }) => {
  const { ticketList, isAdmin, features, personName } = useWorkspace()
  const { remove, say } = useWorkspaceActions()
  const { unsavedRef } = useOutletContext<LayoutContext>()
  const { id, name, contact, phone, email, value } = customer
  const state = customerState(customer)
  const queries = ticketList
    .filter((q) => q.subscriber.toLowerCase() === name.toLowerCase())
    .sort(byUrgency)

  const goBack = () => {
    if (unsavedRef.current) say('Save or undo your changes first')
    else onBack()
  }
  const deleteCustomer = async () => {
    if (await remove('customers', id)) onBack()
  }

  return (
    <>
      <div className="row gap center">
        <div className="grow">
          <Button variant="outlined" size="small" onClick={goBack}>
            ← All customers
          </Button>
          <h2 className="big">{name}</h2>
          <div className="note links">
            {contact && `${contact} · `}
            {phone && (
              <>
                <a href={`tel:${phone.replace(/[^\d+]/g, '')}`}>{phone}</a> ·{' '}
              </>
            )}
            {email && (
              <>
                <a href={`mailto:${email}`}>{email}</a> ·{' '}
              </>
            )}
            Owner: {personName(customer.owner, 'not assigned')}
          </div>
        </div>
        <div className="fit">
          <Pill kind={state.kind}>{state.label}</Pill>
        </div>
      </div>
      <Kpis
        items={[
          { label: 'Subscription start', value: fullDate(customer.startDate) },
          { label: 'Subscription expiry', value: fullDate(customer.expiryDate), alert: needsRenewal(customer) },
          { label: `Value, ${customer.period.toLowerCase()}`, value: value === '' ? '–' : rupees(value) },
          { label: 'Next follow-up', value: shortDate(customer.followUp) || 'None', alert: followUpDue(customer) },
        ]}
      />
      <div className="grid g2 top-align">
        <CustomerForm customer={customer} />
        <div className="grid">
          <RenewForm key={customer.expiryDate} customer={customer} />
          <ContactLog customer={customer} />
          {features.queries && (
            <Paper component="section">
              <h3>Queries from this customer</h3>
              {!queries.length && <Empty>None.</Empty>}
              <ul className="log">
                {queries.slice(0, MAX_QUERIES).map((q) => (
                  <li key={q.id}>
                    <b>{q.title}</b>
                    <div className="note">
                      {q.no} · {q.status}
                      {!isResolved(q) && q.due && ` · resolve by ${shortDate(q.due)}`}
                    </div>
                  </li>
                ))}
              </ul>
            </Paper>
          )}
          {isAdmin && (
            <div>
              <ConfirmButton sure="Delete with all its history?" onConfirm={deleteCustomer}>
                Delete customer
              </ConfirmButton>
            </div>
          )}
        </div>
      </div>
    </>
  )
}

export default CustomerDetail
