import { useI18n } from '../../../i18n/useI18n'
import { AXIS_TEXT } from './palette'

export interface HeatCell {
  weekday: number
  hour: number
  value: number
}

interface HeatmapProps {
  cells: HeatCell[]
  hours: number[]
  weekdayLabels: string[]
  format: (value: number) => string
  ariaLabel: string
}

/** Weekday x hour grid; a single emerald hue goes from light (little use) to dark (heavy use). */
export function Heatmap({ cells, hours, weekdayLabels, format, ariaLabel }: HeatmapProps) {
  const { t } = useI18n()
  const max = Math.max(...cells.map((cell) => cell.value), 0)
  const lookup = new Map(cells.map((cell) => [`${cell.weekday}-${cell.hour}`, cell.value]))

  return (
    <div role="img" aria-label={ariaLabel}>
      <div className="overflow-x-auto">
        <div className="grid min-w-[420px] gap-0.5" style={{ gridTemplateColumns: `2.5rem repeat(${hours.length}, minmax(0, 1fr))` }}>
          <span />
          {hours.map((hour) => (
            <span key={hour} className="text-center text-[11px]" style={{ color: AXIS_TEXT }}>
              {hour}h
            </span>
          ))}
          {weekdayLabels.map((label, index) => (
            <Row key={label} label={label} weekday={index + 1} hours={hours} lookup={lookup} max={max} format={format} />
          ))}
        </div>
      </div>
      <div className="mt-4 flex items-center gap-2 text-xs text-slate-600">
        <span>{t('chart.heatmap.low')}</span>
        <span className="h-2.5 w-28 rounded-full" style={{ background: 'linear-gradient(to right, rgb(10 143 114 / 0.1), rgb(10 143 114 / 1))' }} />
        <span>{t('chart.heatmap.high')}</span>
      </div>
    </div>
  )
}

interface RowProps {
  label: string
  weekday: number
  hours: number[]
  lookup: Map<string, number>
  max: number
  format: (value: number) => string
}

function Row({ label, weekday, hours, lookup, max, format }: RowProps) {
  return (
    <>
      <span className="pr-2 text-right text-xs capitalize leading-7" style={{ color: AXIS_TEXT }}>
        {label}
      </span>
      {hours.map((hour) => {
        const value = lookup.get(`${weekday}-${hour}`) ?? 0
        const alpha = max > 0 && value > 0 ? 0.1 + 0.9 * (value / max) : 0
        return (
          <span
            key={hour}
            title={`${label} ${hour}h: ${format(value)}`}
            className="h-7 rounded-sm bg-slate-100 transition-shadow hover:ring-2 hover:ring-navy-700"
            style={alpha > 0 ? { backgroundColor: `rgb(10 143 114 / ${alpha.toFixed(2)})` } : undefined}
          />
        )
      })}
    </>
  )
}
