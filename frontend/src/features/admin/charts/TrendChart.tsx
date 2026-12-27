import { useRef, useState } from 'react'
import type { MouseEvent } from 'react'
import { AXIS_TEXT, GRID, MAGNITUDE } from './palette'

export interface TrendPoint {
  label: string
  value: number
}

interface TrendChartProps {
  points: TrendPoint[]
  /** Formats a value for the axis and the tooltip. */
  format: (value: number) => string
  ariaLabel: string
  /** Upper bound of the y axis; defaults to a rounded maximum of the data. */
  yMax?: number
}

const W = 640
const H = 240
const PAD = { top: 12, right: 12, bottom: 28, left: 44 }

function niceMax(value: number): number {
  if (value <= 0) return 1
  const magnitude = 10 ** Math.floor(Math.log10(value))
  const normalized = value / magnitude
  const step = normalized <= 1 ? 1 : normalized <= 2 ? 2 : normalized <= 5 ? 5 : 10
  return step * magnitude
}

/** Single-series area/line chart with a hover crosshair and tooltip. */
export function TrendChart({ points, format, ariaLabel, yMax }: TrendChartProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [hover, setHover] = useState<number | null>(null)

  const max = yMax ?? niceMax(Math.max(...points.map((p) => p.value), 0))
  const innerW = W - PAD.left - PAD.right
  const innerH = H - PAD.top - PAD.bottom
  const x = (index: number) => PAD.left + (points.length <= 1 ? innerW / 2 : (index / (points.length - 1)) * innerW)
  const y = (value: number) => PAD.top + innerH - (Math.min(value, max) / max) * innerH

  const line = points.map((p, i) => `${i === 0 ? 'M' : 'L'}${x(i).toFixed(1)},${y(p.value).toFixed(1)}`).join(' ')
  const area = points.length > 0 ? `${line} L${x(points.length - 1).toFixed(1)},${PAD.top + innerH} L${x(0).toFixed(1)},${PAD.top + innerH} Z` : ''
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((f) => f * max)
  const labelEvery = Math.max(1, Math.ceil(points.length / 7))

  const onMove = (event: MouseEvent<SVGSVGElement>) => {
    const rect = event.currentTarget.getBoundingClientRect()
    const position = ((event.clientX - rect.left) / rect.width) * W
    const index = Math.round(((position - PAD.left) / innerW) * (points.length - 1))
    setHover(Math.max(0, Math.min(points.length - 1, index)))
  }

  const hovered = hover !== null ? points[hover] : null

  return (
    <div ref={containerRef} className="relative">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={ariaLabel}
        className="h-auto w-full"
        onMouseMove={onMove}
        onMouseLeave={() => setHover(null)}
      >
        {ticks.map((tick) => (
          <g key={tick}>
            <line x1={PAD.left} x2={W - PAD.right} y1={y(tick)} y2={y(tick)} stroke={GRID} strokeWidth={1} />
            <text x={PAD.left - 8} y={y(tick) + 4} textAnchor="end" fontSize={13} fill={AXIS_TEXT}>
              {format(tick)}
            </text>
          </g>
        ))}
        {points.map((p, i) =>
          i % labelEvery === 0 ? (
            <text key={p.label + i} x={x(i)} y={H - 8} textAnchor="middle" fontSize={13} fill={AXIS_TEXT}>
              {p.label}
            </text>
          ) : null,
        )}
        {area && <path d={area} fill={MAGNITUDE} opacity={0.12} />}
        {line && <path d={line} fill="none" stroke={MAGNITUDE} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />}
        {hover !== null && hovered && (
          <g>
            <line x1={x(hover)} x2={x(hover)} y1={PAD.top} y2={PAD.top + innerH} stroke={AXIS_TEXT} strokeWidth={1} strokeDasharray="3 3" />
            <circle cx={x(hover)} cy={y(hovered.value)} r={5} fill={MAGNITUDE} stroke="#ffffff" strokeWidth={2} />
          </g>
        )}
      </svg>
      {hovered && hover !== null && (
        <div
          role="status"
          className="pointer-events-none absolute z-10 -translate-x-1/2 rounded-lg bg-navy-900 px-3 py-1.5 text-xs text-white shadow-card"
          style={{ left: `${(x(hover) / W) * 100}%`, top: 0 }}
        >
          <span className="block text-navy-200">{hovered.label}</span>
          <span className="font-semibold">{format(hovered.value)}</span>
        </div>
      )}
    </div>
  )
}
