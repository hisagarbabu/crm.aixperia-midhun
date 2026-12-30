import { Empty } from '../../components/ui/labels'
import {
  addDays,
  daysBetween,
  isWorkday,
  parseDay,
  shortDate,
  today,
  weekday,
  type Holidays,
} from '../../utils/dates'
import { isDone } from '../../utils/work'
import type { Project, Stage } from '../workspace/types'

/** Width of one day in pixels. The same as --dw in design.css. */
const DAY = 24
const MAX_DAYS = 400

const barClass = (stage: Stage, now: string): string => {
  if (isDone(stage)) return 'gb done'
  return `gb ${stage.by}${stage.end < now ? ' late' : ''}`
}

const Gantt = ({ project, off }: { project: Project; off: Holidays }) => {
  const stages = project.schedule.filter((s) => s.start && s.end && s.end >= s.start)
  if (!stages.length) {
    return <Empty>No schedule yet. Load the standard schedule or add stages below.</Empty>
  }

  const now = today()
  const { startDate, deliveryDate } = project
  const starts = [...stages.map((s) => s.start), startDate].filter(Boolean).sort()
  const ends = [...stages.map((s) => s.end), deliveryDate].filter(Boolean).sort()
  const from = addDays(starts[0], -1)
  const length = Math.min(MAX_DAYS, daysBetween(from, ends[ends.length - 1]) + 3)
  const days = Array.from({ length }, (_, i) => addDays(from, i))
  const at = (day: string) => daysBetween(from, day)
  const isInside = (day: string) => !!day && at(day) >= 0 && at(day) < length
  const width = length * DAY

  const background = (
    <>
      {days.map(
        (day, i) => !isWorkday(day, off) && <div key={day} className="goff" style={{ left: i * DAY }} />,
      )}
      {isInside(now) && <div className="gtoday" style={{ left: at(now) * DAY + DAY / 2 - 1 }} />}
      {isInside(deliveryDate) && <div className="gdel" style={{ left: (at(deliveryDate) + 1) * DAY - 3 }} />}
    </>
  )

  return (
    <div className="scroll">
      <div className="gantt">
        <div className="grow-row ghead">
          <div className="gl">
            <b>Stage</b>
          </div>
          <div className="gt" style={{ width }}>
            {background}
            {days.map((day, i) => {
              const date = parseDay(day)
              const startsMonth = i === 0 || date.getDate() === 1
              return (
                <div key={day} className="gd" style={{ left: i * DAY }}>
                  {startsMonth ? (
                    <b>{date.toLocaleDateString(undefined, { month: 'short' })}</b>
                  ) : (
                    weekday(day, 'narrow')
                  )}
                  <br />
                  {date.getDate()}
                </div>
              )
            })}
          </div>
        </div>
        {stages.map((s) => (
          <div key={s.id} className="grow-row">
            <div className="gl" title={s.stage}>
              {s.stage}
            </div>
            <div className="gt" style={{ width }}>
              {background}
              {at(s.start) < length && (
                <div
                  className={barClass(s, now)}
                  title={`${s.stage}: ${shortDate(s.start)} to ${shortDate(s.end)}, ${s.status}`}
                  style={{
                    left: at(s.start) * DAY + 1,
                    width: (Math.min(length - 1, at(s.end)) - at(s.start) + 1) * DAY - 2,
                  }}
                />
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default Gantt
