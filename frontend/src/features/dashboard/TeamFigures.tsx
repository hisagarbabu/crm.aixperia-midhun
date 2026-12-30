import Paper from '@mui/material/Paper'
import type { CSSProperties } from 'react'
import { useWorkspace } from '../../hooks/useWorkspace'
import type { Team } from '../../utils/teams'

const TeamFigures = ({ teams }: { teams: Team[] }) => {
  const { isAdmin, projectList } = useWorkspace()
  const groups = teams
    .map((team) => ({ team, projects: projectList.filter((p) => p.team === team.id) }))
    .filter(({ projects }) => isAdmin || projects.length > 0)

  return (
    <Paper component="section" className="gap">
      <h3>Team figures, all time</h3>
      {!isAdmin && <p className="note">Counts only the projects you can see.</p>}
      <div className="tn">
        {groups.map(({ team, projects }) => (
          <div key={team.id} style={{ '--c': team.color } as CSSProperties}>
            <h3>{team.name}</h3>
            <dl>
              {team.figures(projects).map(([label, value]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        ))}
      </div>
    </Paper>
  )
}

export default TeamFigures
