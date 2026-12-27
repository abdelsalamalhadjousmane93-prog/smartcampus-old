import { Table2 } from 'lucide-react'
import { useId, useState } from 'react'
import type { ReactNode } from 'react'
import { useI18n } from '../../../i18n/useI18n'
import { cn } from '../../../lib/cn'

export interface ChartTable {
  headers: string[]
  rows: Array<Array<string | number>>
}

interface ChartCardProps {
  title: string
  description?: string
  /** Data of the chart, offered as an accessible table view. */
  table?: ChartTable
  children: ReactNode
  className?: string
}

/** Card wrapping a chart with a title and a "table view" toggle (the chart is never the only way to read the data). */
export function ChartCard({ title, description, table, children, className }: ChartCardProps) {
  const { t } = useI18n()
  const [showTable, setShowTable] = useState(false)
  const titleId = useId()

  return (
    <section className={cn('min-w-0 rounded-2xl bg-white p-6 shadow-soft', className)} aria-labelledby={titleId}>
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <h2 id={titleId} className="text-lg font-semibold">
            {title}
          </h2>
          {description && <p className="mt-1 text-sm text-slate-600">{description}</p>}
        </div>
        {table && (
          <button
            type="button"
            aria-pressed={showTable}
            onClick={() => setShowTable((value) => !value)}
            className={cn(
              'inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors',
              showTable ? 'border-primary-600 bg-primary-50 text-primary-800' : 'border-slate-200 text-slate-600 hover:bg-navy-50',
            )}
          >
            <Table2 className="h-3.5 w-3.5" aria-hidden="true" />
            {t('chart.tableView')}
          </button>
        )}
      </div>
      {showTable && table ? (
        <div className="max-h-72 overflow-auto">
          <table className="w-full text-left text-sm">
            <thead className="sticky top-0 bg-navy-50 text-xs uppercase tracking-wide text-navy-800">
              <tr>
                {table.headers.map((header) => (
                  <th key={header} scope="col" className="px-3 py-2">
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {table.rows.map((row, index) => (
                <tr key={index}>
                  {row.map((cell, cellIndex) => (
                    <td key={cellIndex} className="px-3 py-2 text-slate-700">
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        children
      )}
    </section>
  )
}
