import { Clock, Hourglass, ShieldCheck, Timer, Undo2 } from 'lucide-react'
import type { TranslationKey } from '../../i18n/en'
import { useI18n } from '../../i18n/useI18n'
import { formatDuration } from '../../lib/format'
import type { BookingRulesView } from '../../types/me'

/** Plain-language recap of the rules that apply to the user, built from the backend values. */
export function RulesCard({ rules }: { rules: BookingRulesView }) {
  const { t } = useI18n()
  const types = rules.allowedTypes.map((type) => t(`roomType.${type}` as TranslationKey)).join(', ')
  const items = [
    { icon: ShieldCheck, text: t('student.rules.types').replace('{types}', types) },
    {
      icon: Timer,
      text: t('student.rules.duration')
        .replace('{min}', formatDuration(rules.minDurationMinutes))
        .replace('{max}', formatDuration(rules.maxDurationMinutes)),
    },
    { icon: Clock, text: t('student.rules.hours').replace('{from}', rules.opensAt).replace('{to}', rules.closesAt) },
    { icon: Hourglass, text: t('student.rules.advance').replace('{days}', String(rules.maxAdvanceDays)) },
    { icon: Undo2, text: t('student.rules.cancel').replace('{hours}', String(rules.cancelDeadlineHours)) },
  ]
  return (
    <section className="rounded-2xl bg-white p-6 shadow-soft" aria-labelledby="rules-title">
      <h2 id="rules-title" className="text-lg font-semibold">
        {t('student.rules.title')}
      </h2>
      <ul className="mt-4 space-y-3 text-sm text-slate-700">
        {items.map((item) => (
          <li key={item.text} className="flex items-start gap-3">
            <item.icon className="mt-0.5 h-4 w-4 shrink-0 text-primary-700" aria-hidden="true" />
            <span>{item.text}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}
