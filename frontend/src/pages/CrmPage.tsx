import CustomerDetail from '../features/crm/CustomerDetail'
import CustomerForm from '../features/crm/CustomerForm'
import CustomerList from '../features/crm/CustomerList'
import { useNavigation } from '../hooks/useNavigation'
import { useWorkspace } from '../hooks/useWorkspace'

const NEW = 'new'

const CrmPage = () => {
  const { customers } = useWorkspace()
  const { target, show } = useNavigation()
  const id = target.get('customer') ?? ''
  const filter = target.get('filter') ?? 'all'
  const goBack = () => show('crm')
  const open = (customer: string) => show('crm', { customer })

  if (id === NEW) return <CustomerForm onBack={goBack} onAdded={open} />
  if (customers[id]) return <CustomerDetail key={id} customer={customers[id]} onBack={goBack} />
  return <CustomerList key={filter} filter={filter} onOpen={open} onAdd={() => open(NEW)} />
}

export default CrmPage
