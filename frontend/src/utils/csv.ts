type Cell = string | number

const formatCell = (value: Cell): string => {
  let text = String(value)
  // Stops a spreadsheet from running typed text as a formula.
  if (typeof value === 'string' && /^[=+\-@\t]/.test(text)) text = `'${text}`
  return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
}

export const downloadCsv = (name: string, rows: Cell[][]): void => {
  const text = '\ufeff' + rows.map((row) => row.map(formatCell).join(',')).join('\r\n')
  const url = URL.createObjectURL(new Blob([text], { type: 'text/csv;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = name
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
