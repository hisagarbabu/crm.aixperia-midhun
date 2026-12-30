import Paper from '@mui/material/Paper'
import DataTable from '../../components/ui/DataTable'
import { Pill } from '../../components/ui/labels'
import LinkButton from '../../components/ui/LinkButton'
import { useNavigation } from '../../hooks/useNavigation'
import { useWorkspace } from '../../hooks/useWorkspace'
import { byExpiry, customerState, needsRenewal } from '../../utils/crm'
import { shortDate } from '../../utils/dates'
import { rupees } from '../../utils/teams'

const MAX_SHOWN = 10

/** person: shows only customers they own, if set. */
const Renewals = ({ person }: { person: string }) => {
  const { customerList, personName, inScope } = useWorkspace()
  const { show } = useNavigation()
  if (!inScope('sales')) return null
  const rows = customerList.filter((c) => needsRenewal(c) && (!person || c.owner === person)).sort(byExpiry)

  return (
    <Paper component="section" className="gap">
      <h3>Subscriptions to renew</h3>
      <DataTable
        rows={rows.slice(0, MAX_SHOWN)}
        empty="Nothing expires in the next 30 days."
        columns={[
          {
            key: 'name',
            label: 'Customer',
            cell: (c) => (
              <>
                <LinkButton onClick={() => show('crm', { customer: c.id })}>{c.name}</LinkButton>
                <small className="note">{c.plan}</small>
              </>
            ),
          },
          { key: 'expiry', label: 'Expiry date', cell: (c) => shortDate(c.expiryDate) },
          {
            key: 'state',
            label: 'Status',
            cell: (c) => <Pill kind={customerState(c).kind}>{customerState(c).label}</Pill>,
          },
          { key: 'value', label: 'Value', numeric: true, cell: (c) => (c.value ? rupees(c.value) : '–') },
          { key: 'owner', label: 'Owner', cell: (c) => personName(c.owner, 'Not assigned') },
        ]}
      />
    </Paper>
  )
}

export default Renewals
