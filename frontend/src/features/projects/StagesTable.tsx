import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import ConfirmButton from '../../components/ui/ConfirmButton'
import { Empty } from '../../components/ui/labels'
import { Options } from '../../components/ui/options'
import SelectInput from '../../components/ui/SelectInput'
import TextInput from '../../components/ui/TextInput'
import { addWorkdays, countWorkdays, type Holidays } from '../../utils/dates'
import { STAGE_STATUSES, round1, sum } from '../../utils/work'
import type { Stage, Task } from '../workspace/types'

const HEADINGS = ['Stage', 'Done by', 'Start', 'Working days', 'End', 'Status', 'Hours logged', '']
const MAX_DAYS = 200

/** Keeps start, end and working days in step with each other. */
const applyChange = (stage: Stage, change: Partial<Stage>, off: Holidays): Stage => {
  const next = { ...stage, ...change }
  if (('start' in change || 'days' in change) && next.start) {
    next.end = addWorkdays(next.start, next.days || 1, off)
  }
  if ('end' in change && next.start && next.end) {
    next.days = Math.max(1, countWorkdays(next.start, next.end, off))
  }
  return next
}

const parseDays = (text: string): number => Math.min(MAX_DAYS, Math.max(1, Math.round(Number(text)) || 1))

interface StagesTableProps {
  stages: Stage[]
  off: Holidays
  /** Tasks of this project, for the hours column. */
  logged: Task[]
  readOnly: boolean
  onChange: (stages: Stage[]) => void
}

const StagesTable = ({ stages, off, logged, readOnly, onChange }: StagesTableProps) => {
  if (!stages.length) return <Empty>No stages yet.</Empty>
  const set = (id: string, change: Partial<Stage>) =>
    onChange(stages.map((s) => (s.id === id ? applyChange(s, change, off) : s)))

  return (
    <div className="scroll">
      <Table className="sched">
        <TableHead>
          <TableRow>
            {HEADINGS.map((heading) => (
              <TableCell key={heading}>{heading}</TableCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {stages.map((s) => (
            <TableRow key={s.id}>
              <TableCell className="stage">
                <TextInput
                  aria-label="Stage name"
                  maxLength={80}
                  disabled={readOnly}
                  value={s.stage}
                  onChange={(e) => set(s.id, { stage: e.target.value })}
                />
              </TableCell>
              <TableCell>
                <SelectInput
                  aria-label="Done by"
                  disabled={readOnly}
                  value={s.by}
                  onChange={(e) => set(s.id, { by: e.target.value as Stage['by'] })}
                >
                  <option value="inhouse">Aixperia</option>
                  <option value="outside">Client or partner</option>
                </SelectInput>
              </TableCell>
              <TableCell>
                <TextInput
                  aria-label="Start"
                  type="date"
                  disabled={readOnly}
                  value={s.start}
                  onChange={(e) => set(s.id, { start: e.target.value })}
                />
              </TableCell>
              <TableCell>
                <TextInput
                  aria-label="Working days"
                  type="number"
                  min="1"
                  max={MAX_DAYS}
                  disabled={readOnly}
                  value={s.days}
                  onChange={(e) => set(s.id, { days: parseDays(e.target.value) })}
                />
              </TableCell>
              <TableCell>
                <TextInput
                  aria-label="End"
                  type="date"
                  disabled={readOnly}
                  value={s.end}
                  onChange={(e) => set(s.id, { end: e.target.value })}
                />
              </TableCell>
              <TableCell>
                <SelectInput
                  aria-label="Status"
                  disabled={readOnly}
                  value={s.status}
                  onChange={(e) => set(s.id, { status: e.target.value })}
                >
                  <Options of={STAGE_STATUSES} />
                </SelectInput>
              </TableCell>
              <TableCell className="n">
                {round1(sum(logged.filter((t) => t.stageId === s.id), (t) => t.hours))}
              </TableCell>
              <TableCell>
                {!readOnly && (
                  <ConfirmButton onConfirm={() => onChange(stages.filter((other) => other.id !== s.id))}>
                    Remove
                  </ConfirmButton>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}

export default StagesTable
