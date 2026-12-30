import Button from '@mui/material/Button'
import type { Customer } from '../features/workspace/types'
import { isExpired, isExpiring } from '../utils/crm'

const subscriptions = (n: number, one: string, many: string): string =>
  `${n} subscription${n === 1 ? one : many}`

const RenewalNotice = ({ due, onOpen }: { due: Customer[]; onOpen: () => void }) => {
  const expired = due.filter(isExpired).length
  const soon = due.filter(isExpiring).length
  const text = [
    soon > 0 && `${subscriptions(soon, ' expires', 's expire')} in the next 30 days`,
    expired > 0 && `${subscriptions(expired, ' has', 's have')} already expired`,
  ]
    .filter(Boolean)
    .join(', and ')

  return (
    <div className="banner">
      <span>
        <b>{text}.</b>
      </span>
      <Button size="small" onClick={onOpen}>
        See renewals
      </Button>
    </div>
  )
}

export default RenewalNotice
