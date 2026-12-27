export interface Segment {
  key: string
  label: string
  value: number
  color: string
}

/** One horizontal bar split into segments (2px surface gap) with an inline legend carrying the counts. */
export function StackedBar({ segments, ariaLabel }: { segments: Segment[]; ariaLabel: string }) {
  const total = segments.reduce((sum, segment) => sum + segment.value, 0)
  return (
    <div>
      <div role="img" aria-label={ariaLabel} className="flex h-4 gap-0.5 overflow-hidden rounded-full bg-slate-100">
        {total > 0 &&
          segments
            .filter((segment) => segment.value > 0)
            .map((segment) => (
              <div key={segment.key} title={`${segment.label}: ${segment.value}`} style={{ flexGrow: segment.value, backgroundColor: segment.color }} />
            ))}
      </div>
      <ul className="mt-4 grid gap-2 sm:grid-cols-3">
        {segments.map((segment) => (
          <li key={segment.key} className="flex items-center gap-2 text-sm text-slate-700">
            <span className="h-3 w-3 shrink-0 rounded-sm" style={{ backgroundColor: segment.color }} aria-hidden="true" />
            <span>{segment.label}</span>
            <span className="ml-auto font-semibold tabular-nums text-navy-900">{segment.value}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
