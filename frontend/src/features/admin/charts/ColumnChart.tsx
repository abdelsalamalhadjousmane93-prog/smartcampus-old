import { useState } from 'react'
import { AXIS_TEXT, GRID, MAGNITUDE } from './palette'

export interface ColumnDatum {
  label: string
  value: number
}

interface ColumnChartProps {
  data: ColumnDatum[]
  format: (value: number) => string
  ariaLabel: string
}

const W = 640
const H = 220
const PAD = { top: 12, right: 12, bottom: 28, left: 44 }

function niceMax(value: number): number {
  if (value <= 0) return 1
  const magnitude = 10 ** Math.floor(Math.log10(value))
  const normalized = value / magnitude
  return (normalized <= 1 ? 1 : normalized <= 2 ? 2 : normalized <= 5 ? 5 : 10) * magnitude
}

/** Vertical bars anchored to the baseline (4px rounded data end, 2px gap), with a per-bar hover tooltip. */
export function ColumnChart({ data, format, ariaLabel }: ColumnChartProps) {
  const [hover, setHover] = useState<number | null>(null)
  const max = niceMax(Math.max(...data.map((d) => d.value), 0))
  const innerW = W - PAD.left - PAD.right
  const innerH = H - PAD.top - PAD.bottom
  const slot = innerW / Math.max(data.length, 1)
  const barW = Math.min(slot - 2, 36)
  const y = (value: number) => PAD.top + innerH - (value / max) * innerH
  const ticks = [0, 0.5, 1].map((f) => f * max)

  return (
    <div className="relative">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={ariaLabel} className="h-auto w-full" onMouseLeave={() => setHover(null)}>
        {ticks.map((tick) => (
          <g key={tick}>
            <line x1={PAD.left} x2={W - PAD.right} y1={y(tick)} y2={y(tick)} stroke={GRID} strokeWidth={1} />
            <text x={PAD.left - 8} y={y(tick) + 4} textAnchor="end" fontSize={14} fill={AXIS_TEXT}>
              {format(tick)}
            </text>
          </g>
        ))}
        {data.map((d, i) => {
          const cx = PAD.left + slot * i + slot / 2
          const height = Math.max((d.value / max) * innerH, d.value > 0 ? 2 : 0)
          return (
            <g key={d.label} onMouseEnter={() => setHover(i)}>
              <rect x={PAD.left + slot * i} y={PAD.top} width={slot} height={innerH} fill="transparent" />
              <rect
                x={cx - barW / 2}
                y={PAD.top + innerH - height}
                width={barW}
                height={height}
                rx={4}
                fill={MAGNITUDE}
                opacity={hover === null || hover === i ? 1 : 0.55}
              />
              <text x={cx} y={H - 8} textAnchor="middle" fontSize={14} fill={AXIS_TEXT}>
                {d.label}
              </text>
            </g>
          )
        })}
      </svg>
      {hover !== null && (
        <div
          role="status"
          className="pointer-events-none absolute z-10 -translate-x-1/2 rounded-lg bg-navy-900 px-3 py-1.5 text-xs text-white shadow-card"
          style={{ left: `${((PAD.left + slot * hover + slot / 2) / W) * 100}%`, top: 0 }}
        >
          <span className="block text-navy-200">{data[hover].label}</span>
          <span className="font-semibold">{format(data[hover].value)}</span>
        </div>
      )}
    </div>
  )
}
