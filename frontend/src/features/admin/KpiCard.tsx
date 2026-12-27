import type { LucideIcon } from 'lucide-react'
import { cn } from '../../lib/cn'

type Tone = 'primary' | 'navy' | 'gold' | 'danger'

const tones: Record<Tone, string> = {
  primary: 'bg-primary-50 text-primary-700',
  navy: 'bg-navy-100 text-navy-800',
  gold: 'bg-gold-100 text-navy-900',
  danger: 'bg-red-100 text-red-800',
}

interface KpiCardProps {
  icon: LucideIcon
  label: string
  value: string
  hint?: string
  tone?: Tone
}

/** Headline figure of the dashboards. */
export function KpiCard({ icon: Icon, label, value, hint, tone = 'primary' }: KpiCardProps) {
  return (
    <div className="flex items-start gap-4 rounded-2xl bg-white p-5 shadow-soft">
      <span className={cn('grid h-11 w-11 shrink-0 place-items-center rounded-xl', tones[tone])}>
        <Icon className="h-5 w-5" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</p>
        <p className="mt-1 font-heading text-2xl font-semibold text-navy-900">{value}</p>
        {hint && <p className="mt-0.5 text-xs text-slate-500">{hint}</p>}
      </div>
    </div>
  )
}
