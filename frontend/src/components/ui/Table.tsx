import type { ReactNode } from 'react'

interface Column<T> {
  key: string
  header: string
  render?: (row: T) => ReactNode
}

interface TableProps<T> {
  columns: Column<T>[]
  data: T[]
  emptyMessage?: string
}

export function Table<T>({
  columns,
  data,
  emptyMessage = 'No records yet',
}: TableProps<T>) {
  if (!data.length) {
    return (
      <p className="py-8 text-center text-sm text-[var(--text-muted)]">{emptyMessage}</p>
    )
  }
  return (
    <div className="overflow-x-auto rounded-xl border border-[var(--border-subtle)]">
      <table className="min-w-full text-left text-sm">
        <thead className="bg-[#0A1628]/40 text-[var(--text-muted)]">
          <tr>
            {columns.map((col) => (
              <th key={col.key} className="px-4 py-3 font-medium">{col.header}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row, i) => (
            <tr key={i} className="border-t border-[var(--border-subtle)] hover:bg-white/5">
              {columns.map((col) => (
                <td key={col.key} className="px-4 py-3 text-[var(--text-secondary)]">
                  {col.render ? col.render(row) : String((row as Record<string, unknown>)[col.key] ?? '')}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
