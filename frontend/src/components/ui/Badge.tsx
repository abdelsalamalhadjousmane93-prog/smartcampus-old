import type { ReactNode } from 'react'
import { cn } from '../../lib/cn'

type BadgeTone = 'success' | 'neutral' | 'danger' | 'info' | 'gold'

const tones: Record<BadgeTone, string> = {
  success: 'bg-primary-100 text-primary-800',
  neutral: 'bg-slate-100 text-slate-700',
  danger: 'bg-red-100 text-red-800',
  info: 'bg-navy-100 text-navy-800',
  gold: 'bg-gold-100 text-navy-900',
}

export function Badge({ tone = 'neutral', children }: { tone?: BadgeTone; children: ReactNode }) {
  return <span className={cn('inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold', tones[tone])}>{children}</span>
}
