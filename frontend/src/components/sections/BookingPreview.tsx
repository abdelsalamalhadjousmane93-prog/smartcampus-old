import { CalendarCheck2, CheckCircle2, Monitor, Users, Wifi } from 'lucide-react'
import { useI18n } from '../../i18n/useI18n'
import { cn } from '../../lib/cn'

type SlotState = 'busy' | 'free' | 'selected'

const slots: Array<{ time: string; state: SlotState }> = [
  { time: '08:00', state: 'busy' },
  { time: '10:00', state: 'free' },
  { time: '12:00', state: 'free' },
  { time: '14:00', state: 'selected' },
  { time: '16:00', state: 'free' },
  { time: '18:00', state: 'busy' },
]

const slotStyles: Record<SlotState, string> = {
  busy: 'bg-white/5 text-slate-500 line-through',
  free: 'bg-white/10 text-white',
  selected: 'bg-primary-500 text-white ring-2 ring-primary-200',
}

/** Decorative illustration of the booking experience (not interactive). */
export function BookingPreview() {
  const { t } = useI18n()

  return (
    <div role="img" aria-label={t('home.mock.alt')} className="relative mx-auto w-full max-w-md">
      <div aria-hidden="true" className="absolute -right-5 -top-5 h-full w-full rounded-[2.5rem] border-[10px] border-primary-200/70" />
      <div aria-hidden="true" className="absolute -bottom-6 -left-6 h-28 w-28 rounded-full bg-gold-300/60 blur-2xl" />

      <div aria-hidden="true" className="relative rounded-3xl bg-navy-900 p-6 text-white shadow-card">
        <div className="flex items-start justify-between">
          <div>
            <p className="font-heading text-xl font-semibold text-white">B-204</p>
            <p className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-300">
              <span className="inline-flex items-center gap-1.5">
                <Users className="h-4 w-4" /> {t('home.mock.capacity')}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Monitor className="h-4 w-4" /> {t('home.mock.projector')}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Wifi className="h-4 w-4" /> Wi-Fi
              </span>
            </p>
          </div>
          <span className="rounded-full bg-primary-500/20 px-3 py-1 text-xs font-semibold text-primary-300">{t('home.mock.available')}</span>
        </div>

        <div className="mt-6 grid grid-cols-3 gap-3">
          {slots.map((slot) => (
            <div key={slot.time} className={cn('rounded-xl px-3 py-3 text-center text-sm font-medium', slotStyles[slot.state])}>
              {slot.time}
            </div>
          ))}
        </div>

        <div className="mt-6 flex items-center justify-center gap-2 rounded-xl bg-gold-400 px-4 py-3 font-heading text-sm font-semibold text-navy-900">
          <CalendarCheck2 className="h-4 w-4" />
          {t('home.mock.reserve')}
        </div>
      </div>

      <div
        aria-hidden="true"
        className="absolute -bottom-5 right-4 flex items-center gap-2 rounded-xl bg-white px-4 py-3 text-sm font-semibold text-navy-900 shadow-card ring-1 ring-slate-100"
      >
        <CheckCircle2 className="h-5 w-5 text-primary-600" />
        {t('home.mock.confirmed')}
      </div>
    </div>
  )
}
