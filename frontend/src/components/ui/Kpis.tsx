import type { ReactNode } from 'react'

export interface Kpi {
  label: string
  value: ReactNode
  alert?: boolean
}

const Kpis = ({ items }: { items: Kpi[] }) => (
  <div className="kpis">
    {items.map(({ label, value, alert }) => (
      <div key={label} className={`kpi${alert ? ' alert' : ''}`}>
        <div className="num">{value}</div>
        <div className="lab">{label}</div>
      </div>
    ))}
  </div>
)

export default Kpis
