import ButtonBase from '@mui/material/ButtonBase'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import type { ReactNode } from 'react'
import { Empty } from './labels'

export interface Column<Row> {
  key: string
  label: string
  cell: (row: Row) => ReactNode
  /** Right-aligned. */
  numeric?: boolean
  /** Shows the cell in red. */
  late?: (row: Row) => boolean
}

export interface Sort {
  key: string
  direction: 1 | -1
}

interface DataTableProps<Row> {
  columns: Column<Row>[]
  rows: Row[]
  empty: string
  sort?: Sort
  onSort?: (key: string) => void
}

const cellClass = (numeric = false, late = false): string | undefined =>
  [numeric && 'n', late && 'late'].filter(Boolean).join(' ') || undefined

/** On a phone each row becomes a labelled card. */
const DataTable = <Row extends { id: string }>({ columns, rows, empty, sort, onSort }: DataTableProps<Row>) => {
  if (!rows.length) return <Empty>{empty}</Empty>

  const directionOf = (key: string) => {
    if (sort?.key !== key) return undefined
    return sort.direction < 0 ? 'descending' : 'ascending'
  }
  const arrows = { ascending: ' ↑', descending: ' ↓' }

  return (
    <div className="scroll">
      <Table className="stack-t">
        <TableHead>
          <TableRow>
            {columns.map(({ key, label, numeric }) => {
              const direction = directionOf(key)
              return (
                <TableCell key={key} className={cellClass(numeric)} aria-sort={direction}>
                  {onSort ? (
                    <ButtonBase className="sort" onClick={() => onSort(key)}>
                      {label}
                      {direction && arrows[direction]}
                    </ButtonBase>
                  ) : (
                    label
                  )}
                </TableCell>
              )
            })}
          </TableRow>
        </TableHead>
        <TableBody>
          {rows.map((row) => (
            <TableRow key={row.id}>
              {columns.map(({ key, label, numeric, late, cell }) => (
                <TableCell key={key} data-l={label} className={cellClass(numeric, late?.(row))}>
                  {cell(row)}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}

export default DataTable
