import { MAGNITUDE } from './palette'

export interface BarListItem {
  key: string | number
  label: string
  sublabel?: string
  value: number
  /** Text shown at the end of the bar. */
  display: string
  /** Optional bar color (defaults to the brand emerald). */
  color?: string
}

interface BarListProps {
  items: BarListItem[]
  /** Value represented by a full bar; defaults to the largest item. */
  max?: number
  emptyLabel: string
}

/** Ranked horizontal bars with the label above and the value at the end (every bar is labelled, no legend needed). */
export function BarList({ items, max, emptyLabel }: BarListProps) {
  if (items.length === 0) {
    return <p className="py-8 text-center text-sm text-slate-500">{emptyLabel}</p>
  }
  const top = max ?? Math.max(...items.map((item) => item.value), 0)
  return (
    <ul className="space-y-4">
      {items.map((item) => {
        const width = top > 0 ? Math.max((item.value / top) * 100, item.value > 0 ? 2 : 0) : 0
        return (
          <li key={item.key} title={`${item.label}: ${item.display}`}>
            <div className="mb-1 flex items-baseline justify-between gap-3 text-sm">
              <span className="min-w-0 truncate font-medium text-navy-900">
                {item.label}
                {item.sublabel && <span className="ml-2 text-xs font-normal text-slate-500">{item.sublabel}</span>}
              </span>
              <span className="shrink-0 font-semibold tabular-nums text-navy-800">{item.display}</span>
            </div>
            <div className="h-2.5 rounded-full bg-slate-100">
              <div className="h-full rounded-full" style={{ width: `${Math.min(width, 100)}%`, backgroundColor: item.color ?? MAGNITUDE }} />
            </div>
          </li>
        )
      })}
    </ul>
  )
}
