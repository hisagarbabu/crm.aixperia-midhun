import Button from '@mui/material/Button'
import ButtonBase from '@mui/material/ButtonBase'
import Paper from '@mui/material/Paper'
import type { CSSProperties } from 'react'
import { TeamLegend } from '../../components/ui/labels'
import SelectInput from '../../components/ui/SelectInput'
import { addDays, longDate, monthName, parseDay, showTime, toDay, today, weekday, weekStart } from '../../utils/dates'
import { teamInfo } from '../../utils/teams'
import { groupBy } from '../../utils/work'
import type { CalendarEvent } from '../workspace/types'

const MAX_PER_DAY = 3

interface MonthViewProps {
  events: CalendarEvent[]
  /** The chosen day. */
  day: string
  /** The first day of the month shown. */
  month: string
  show: string
  onDay: (day: string) => void
  onMonth: (month: string) => void
  onToday: () => void
  onShow: (show: string) => void
}

const MonthView = ({ events, day, month, show, onDay, onMonth, onToday, onShow }: MonthViewProps) => {
  const now = today()
  const first = weekStart(month)
  const isInMonth = (d: string) => d.slice(0, 7) === month.slice(0, 7)
  const length = isInMonth(addDays(first, 35)) ? 42 : 35
  const days = Array.from({ length }, (_, i) => addDays(first, i))
  const byDay = groupBy(events, (e) => e.date)

  const move = (count: number) => {
    const date = parseDay(month)
    date.setMonth(date.getMonth() + count)
    onMonth(toDay(date))
  }

  return (
    <Paper component="section" className="gap">
      <div className="row center gap-s">
        <h2 className="grow" aria-live="polite">
          {monthName(month)}
        </h2>
        <SelectInput fit aria-label="Show" value={show} onChange={(e) => onShow(e.target.value)}>
          <option value="">All events</option>
          <option value="Meeting">Meetings only</option>
          <option value="Training">Trainings only</option>
          <option value="mine">Only mine</option>
        </SelectInput>
        <div className="actions fit">
          <Button variant="outlined" aria-label="Previous month" onClick={() => move(-1)}>
            ←
          </Button>
          <Button variant="outlined" onClick={onToday}>
            Today
          </Button>
          <Button variant="outlined" aria-label="Next month" onClick={() => move(1)}>
            →
          </Button>
        </div>
      </div>
      <div className="cal">
        {days.slice(0, 7).map((d) => (
          <span key={d}>{weekday(d)}</span>
        ))}
        {days.map((d) => {
          const onDate = byDay.get(d) ?? []
          return (
            <ButtonBase
              key={d}
              className={`day${isInMonth(d) ? '' : ' out'}${d === now ? ' now' : ''}`}
              aria-pressed={d === day}
              aria-label={`${longDate(d)}, ${onDate.length} event${onDate.length === 1 ? '' : 's'}`}
              onClick={() => onDay(d)}
            >
              <span className="dn">{parseDay(d).getDate()}</span>
              {onDate.slice(0, MAX_PER_DAY).map((e) => (
                <span
                  key={e.id}
                  className={`ev${e.cancelled ? ' x' : ''}`}
                  style={{ '--c': teamInfo(e.team).color } as CSSProperties}
                >
                  {showTime(e.start)} {e.title}
                </span>
              ))}
              {onDate.length > MAX_PER_DAY && <small>+{onDate.length - MAX_PER_DAY} more</small>}
            </ButtonBase>
          )
        })}
      </div>
      <TeamLegend />
    </Paper>
  )
}

export default MonthView
