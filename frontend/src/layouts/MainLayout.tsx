import Paper from '@mui/material/Paper'
import { useEffect, useRef, useState } from 'react'
import { Navigate, Outlet, useNavigate } from 'react-router-dom'
import ChangePasswordForm from '../components/ChangePasswordForm'
import ConfirmButton from '../components/ui/ConfirmButton'
import { Empty } from '../components/ui/labels'
import Toast from '../components/Toast'
import type { FeatureId, Scope } from '../features/workspace/types'
import { workspaceClosed, workspaceOpened } from '../features/workspace/workspaceSlice'
import { useAppDispatch, useAppSelector } from '../hooks/redux'
import { pathFor, useNavigation, type Target } from '../hooks/useNavigation'
import type { LayoutContext } from '../hooks/useUnsavedChanges'
import { useWorkspace } from '../hooks/useWorkspace'
import { useWorkspaceActions } from '../hooks/useWorkspaceActions'
import { needsRenewal } from '../utils/crm'
import { FEATURES } from '../utils/features'
import AppHeader from './AppHeader'
import RenewalNotice from './RenewalNotice'

/** Keeps the live stream open while a signed-in page is shown. */
const MainLayout = () => {
  const dispatch = useAppDispatch()
  const loaded = useAppSelector((state) => state.workspace.viewer !== null)

  useEffect(() => {
    dispatch(workspaceOpened())
    return () => {
      dispatch(workspaceClosed())
    }
  }, [dispatch])

  return (
    <>
      {loaded ? <Shell /> : <p className="wrap empty">Loading your tracker…</p>}
      <Toast />
    </>
  )
}

const Shell = () => {
  const { features, customerList, hasSample, isAdmin } = useWorkspace()
  const { say, send } = useWorkspaceActions()
  const { scope, feature } = useNavigation()
  const navigate = useNavigate()
  const [changingPassword, setChangingPassword] = useState(false)
  const unsavedRef = useRef(false)

  const tabs = FEATURES.filter(([id]) => features[id])
  const due = customerList.filter(needsRenewal)

  // A bookmark may point to a tab this team no longer has.
  const isAllowed = feature !== null && features[feature]
  if (!isAllowed && tabs.length) return <Navigate to={pathFor(scope, tabs[0][0])} replace />

  const goTo = (nextScope: Scope, nextFeature: FeatureId, target?: Target) => {
    if (unsavedRef.current) {
      say('Save your changes or go back first')
      return
    }
    setChangingPassword(false)
    navigate(pathFor(nextScope, nextFeature, target))
  }

  return (
    <>
      <AppHeader
        tabs={tabs}
        dueCount={due.length}
        changingPassword={changingPassword}
        onTogglePassword={() => setChangingPassword(!changingPassword)}
        onScope={(next) => feature && goTo(next, feature)}
        onTab={(next) => goTo(scope, next)}
      />
      <main className="wrap">
        {changingPassword && (
          <Paper className="gap">
            <ChangePasswordForm onDone={() => setChangingPassword(false)} />
          </Paper>
        )}
        {due.length > 0 && feature !== 'crm' && (
          <RenewalNotice due={due} onOpen={() => goTo(scope, 'crm', { filter: 'renew' })} />
        )}
        {hasSample && (
          <div className="banner">
            <span>Some of what you see is sample data, so you can see how the tracker works.</span>
            {isAdmin && (
              <ConfirmButton
                variant="contained"
                color="error"
                sure="Click again to remove"
                onConfirm={() => send('DELETE', '/sample-data', undefined, 'Sample data removed')}
              >
                Remove sample data
              </ConfirmButton>
            )}
          </div>
        )}
        {isAllowed ? (
          <Outlet key={scope} context={{ unsavedRef } satisfies LayoutContext} />
        ) : (
          <Empty>Nothing is switched on for your team yet. Ask your admin.</Empty>
        )}
      </main>
    </>
  )
}

export default MainLayout
