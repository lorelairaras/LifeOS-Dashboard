export interface Column<T> {
  id: string
  header: string
  render: (row: T) => React.ReactNode
  /** Extra classes for both the header and body cell (e.g. width, hide on mobile). */
  className?: string
}

interface DataTableProps<T> {
  rows: T[]
  columns: Column<T>[]
  getRowId: (row: T) => string
  /** Accessible name for the table. */
  label: string
  /** Trailing cell content (row actions such as edit/delete). */
  rowActions?: (row: T) => React.ReactNode
  /** "+ New" row at the bottom, Notion-style. */
  onAdd?: () => void
  addLabel?: string
  testId?: string
}

/** Generic database table. Columns and actions come from the feature; no business logic here. */
export default function DataTable<T>({
  rows,
  columns,
  getRowId,
  label,
  rowActions,
  onAdd,
  addLabel = 'New',
  testId,
}: DataTableProps<T>) {
  return (
    <div className="relative overflow-x-auto">
      <table className="w-full min-w-[560px] border-collapse text-left text-sm" aria-label={label} data-testid={testId}>
        <thead>
          <tr className="border-b border-line">
            {columns.map((col) => (
              <th key={col.id} scope="col" className={`px-2 py-2 text-[13px] font-normal text-muted ${col.className ?? ''}`}>
                {col.header}
              </th>
            ))}
            {rowActions && (
              <th scope="col" className="w-20 px-2 py-2">
                <span className="sr-only">Actions</span>
              </th>
            )}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={getRowId(row)} className="group border-b border-line align-middle hover:bg-hover/60">
              {columns.map((col) => (
                <td key={col.id} className={`px-2 py-2 ${col.className ?? ''}`}>
                  {col.render(row)}
                </td>
              ))}
              {rowActions && (
                <td className="px-2 py-1 text-right">
                  <div className="flex justify-end gap-0.5 transition-opacity [@media(hover:hover)]:opacity-0 group-hover:opacity-100 group-focus-within:opacity-100">
                    {rowActions(row)}
                  </div>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
      {onAdd && (
        <button
          type="button"
          onClick={onAdd}
          className="flex min-h-[40px] w-full items-center gap-1.5 px-2 text-left text-sm text-muted hover:bg-hover hover:text-ink"
        >
          <span aria-hidden="true">+</span> {addLabel}
        </button>
      )}
    </div>
  )
}
