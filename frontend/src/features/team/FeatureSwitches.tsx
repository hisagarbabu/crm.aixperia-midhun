import Paper from '@mui/material/Paper'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import { TeamTag } from '../../components/ui/labels'
import { useWorkspace } from '../../hooks/useWorkspace'
import { useWorkspaceActions } from '../../hooks/useWorkspaceActions'
import { FEATURES } from '../../utils/features'
import { TEAMS } from '../../utils/teams'

const FeatureSwitches = () => {
  const { settings, inScope } = useWorkspace()
  const { send } = useWorkspaceActions()

  return (
    <Paper component="section" className="gap">
      <h2>What each team can use</h2>
      <p className="note">
        Untick a tab to hide it from that team. Changes apply at once. Admins always see everything.
      </p>
      <div className="scroll">
        <Table className="switches">
          <TableHead>
            <TableRow>
              <TableCell>Team</TableCell>
              {FEATURES.map(([id, label]) => (
                <TableCell key={id}>{label}</TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {TEAMS.filter((team) => inScope(team.id)).map((team) => (
              <TableRow key={team.id}>
                <TableCell>
                  <TeamTag team={team.id} />
                </TableCell>
                {FEATURES.map(([id, label]) => (
                  <TableCell key={id}>
                    <label className="tick">
                      <input
                        type="checkbox"
                        aria-label={`${team.name}: ${label}`}
                        checked={settings[team.id]?.features[id] ?? false}
                        onChange={(e) =>
                          send('PATCH', `/team-settings/${team.id}`, { features: { [id]: e.target.checked } })
                        }
                      />
                    </label>
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </Paper>
  )
}

export default FeatureSwitches
