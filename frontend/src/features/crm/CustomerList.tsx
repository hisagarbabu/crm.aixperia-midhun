import Button from '@mui/material/Button'
import Paper from '@mui/material/Paper'
import { useState } from 'react'
import DataTable from '../../components/ui/DataTable'
import Field from '../../components/ui/Field'
import Kpis from '../../components/ui/Kpis'
import { Pill } from '../../components/ui/labels'
import LinkButton from '../../components/ui/LinkButton'
import { PeopleOptions } from '../../components/ui/options'
import SelectInput from '../../components/ui/SelectInput'
import TextInput from '../../components/ui/TextInput'
import { useWorkspace } from '../../hooks/useWorkspace'
import { SOON, byExpiry, customerState, followUpDue, isExpired, isExpiring, needsRenewal } from '../../utils/crm'
import { downloadCsv } from '../../utils/csv'
import { fullDate, shortDate, today } from '../../utils/dates'
import { rupees } from '../../utils/teams'
import { sum } from '../../utils/work'
import type { Customer } from '../workspace/types'

const MAX_SHOWN = 200

const isActive = (c: Customer): boolean => c.status === 'Subscribed' && !isExpired(c)

const FILTERS: Record<string, { label: string; test: (c: Customer) => boolean }> = {
  all: { label: 'All customers', test: () => true },
  renew: { label: `Expired or expiring in ${SOON} days`, test: needsRenewal },
  active: { label: 'Active subscribers', test: isActive },
  follow: { label: 'Follow-up due', test: followUpDue },
  prospects: { label: 'Prospects', test: (c) => c.status === 'Prospect' },
  cancelled: { label: 'Cancelled', test: (c) => c.status === 'Cancelled' },
}

interface CustomerListProps {
  /** The filter to start with. */
  filter: string
  onOpen: (id: string) => void
  onAdd: () => void
}

const CustomerList = ({ filter, onOpen, onAdd }: CustomerListProps) => {
  const { customerList: all, activePeople, personName } = useWorkspace()
  const [show, setShow] = useState(Object.hasOwn(FILTERS, filter) ? filter : 'all')
  const [owner, setOwner] = useState('')
  const [find, setFind] = useState('')

  const words = find.trim().toLowerCase()
  const matches = (c: Customer) =>
    [c.name, c.contact, c.phone, c.email, c.place, c.plan].join(' ').toLowerCase().includes(words)
  const shown = all
    .filter((c) => FILTERS[show].test(c) && (!owner || c.owner === owner) && matches(c))
    .sort(show === 'follow' ? (a, b) => a.followUp.localeCompare(b.followUp) : byExpiry)
  const expiring = all.filter(isExpiring)
  const expired = all.filter(isExpired).length
  const followUps = all.filter(followUpDue).length

  const exportCsv = () =>
    downloadCsv(`customers-${today()}.csv`, [
      ['Customer', 'Contact', 'Phone', 'Email', 'Place', 'Status', 'Owner', 'Lead source', 'Plan', 'Users', 'Value', 'Billing period', 'Start date', 'Expiry date', 'Next follow-up', 'Notes'],
      ...shown.map((c) => [c.name, c.contact, c.phone, c.email, c.place, c.status, personName(c.owner, ''), c.source, c.plan, c.users, c.value, c.period, c.startDate, c.expiryDate, c.followUp, c.note]),
    ])

  return (
    <>
      <Kpis
        items={[
          { label: 'Active subscribers', value: all.filter(isActive).length },
          { label: `Expiring in ${SOON} days`, value: expiring.length, alert: expiring.length > 0 },
          { label: 'Expired, not renewed', value: expired, alert: expired > 0 },
          { label: 'Follow-ups due', value: followUps, alert: followUps > 0 },
        ]}
      />
      <Paper>
        <div className="head">
          <h2>Customers</h2>
          <div className="actions">
            <Button variant="outlined" onClick={exportCsv}>
              Export CSV
            </Button>
            <Button onClick={onAdd}>Add customer</Button>
          </div>
        </div>
        {expiring.length > 0 && (
          <p className="note">
            Renewals worth {rupees(sum(expiring, (c) => c.value))} are due in the next {SOON} days.
          </p>
        )}
        <div className="row gap-s">
          <Field label="Show">
            <SelectInput value={show} onChange={(e) => setShow(e.target.value)}>
              {Object.entries(FILTERS).map(([key, { label }]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </SelectInput>
          </Field>
          <Field label="Owner">
            <SelectInput value={owner} onChange={(e) => setOwner(e.target.value)}>
              <option value="">Everyone</option>
              <PeopleOptions people={activePeople} />
            </SelectInput>
          </Field>
          <div className="search">
            <Field label="Search">
              <TextInput
                type="search"
                placeholder="Name, contact, phone or plan"
                value={find}
                onChange={(e) => setFind(e.target.value)}
              />
            </Field>
          </div>
        </div>
        <DataTable
          rows={shown.slice(0, MAX_SHOWN)}
          empty={all.length ? 'No customers match this view.' : 'No customers yet. Add the first one.'}
          columns={[
            {
              key: 'name',
              label: 'Customer',
              cell: (c) => (
                <>
                  <LinkButton onClick={() => onOpen(c.id)}>{c.name}</LinkButton>
                  <small className="note">{[c.contact, c.phone].filter(Boolean).join(' · ')}</small>
                </>
              ),
            },
            {
              key: 'plan',
              label: 'Plan',
              cell: (c) => (
                <>
                  {c.plan || '–'}
                  {c.value !== '' && (
                    <small className="note">
                      {rupees(c.value)} · {c.period}
                    </small>
                  )}
                </>
              ),
            },
            { key: 'start', label: 'Start date', cell: (c) => fullDate(c.startDate) },
            { key: 'expiry', label: 'Expiry date', cell: (c) => fullDate(c.expiryDate) },
            {
              key: 'state',
              label: 'Status',
              cell: (c) => <Pill kind={customerState(c).kind}>{customerState(c).label}</Pill>,
            },
            { key: 'follow', label: 'Follow-up', cell: (c) => shortDate(c.followUp) || '–', late: followUpDue },
            { key: 'owner', label: 'Owner', cell: (c) => personName(c.owner, 'Not assigned') },
          ]}
        />
        {shown.length > MAX_SHOWN && (
          <p className="note">
            Showing the first {MAX_SHOWN} of {shown.length}. Search to find others.
          </p>
        )}
      </Paper>
    </>
  )
}

export default CustomerList
