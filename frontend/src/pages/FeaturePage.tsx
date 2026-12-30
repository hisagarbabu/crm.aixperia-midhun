import type { ComponentType } from 'react'
import type { FeatureId } from '../features/workspace/types'
import { useNavigation } from '../hooks/useNavigation'
import CalendarPage from './CalendarPage'
import CrmPage from './CrmPage'
import DashboardPage from './DashboardPage'
import LogTasksPage from './LogTasksPage'
import ProjectsPage from './ProjectsPage'
import QueriesPage from './QueriesPage'
import TeamPage from './TeamPage'

const PAGES: Record<FeatureId, ComponentType> = {
  log: LogTasksPage,
  dashboard: DashboardPage,
  projects: ProjectsPage,
  crm: CrmPage,
  calendar: CalendarPage,
  queries: QueriesPage,
  team: TeamPage,
}

/** The page for the tab in the address. MainLayout has checked that the team may use it. */
const FeaturePage = () => {
  const { feature } = useNavigation()
  if (!feature) return null
  const Page = PAGES[feature]
  return <Page />
}

export default FeaturePage
