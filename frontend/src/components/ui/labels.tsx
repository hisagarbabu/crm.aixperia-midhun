import type { ReactNode } from 'react'
import type { Scope } from '../../features/workspace/types'
import { TEAMS, percent, teamInfo } from '../../utils/teams'
import type { PillKind } from '../../utils/work'

export const Pill = ({ kind, children }: { kind: PillKind; children: ReactNode }) => (
  <span className={`pill ${kind}`}>{children}</span>
)

/** Shows the team's name, unless given other text. */
export const TeamTag = ({ team, children }: { team: string; children?: ReactNode }) => (
  <span className="tag" style={{ background: teamInfo(team).color }}>
    {children ?? teamInfo(team).name}
  </span>
)

export const TeamLegend = ({ scope = '' }: { scope?: Scope }) => (
  <div className="legend">
    {TEAMS.filter((team) => !scope || team.id === scope).map((team) => (
      <span key={team.id}>
        <i style={{ background: team.color }} />
        {team.name}
      </span>
    ))}
  </div>
)

/** value: 0 to 1. */
export const Progress = ({ value }: { value: number }) => (
  <div className="prog">
    <i style={{ width: percent(value) }} />
  </div>
)

export const Empty = ({ children }: { children: ReactNode }) => <div className="empty">{children}</div>
