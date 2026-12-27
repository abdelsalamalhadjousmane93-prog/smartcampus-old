import { CalendarClock, ListChecks, Search, ShieldCheck } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useI18n } from '../../i18n/useI18n'
import type { TranslationKey } from '../../i18n/en'
import { SectionHeading } from '../ui/SectionHeading'

const features: Array<{ icon: LucideIcon; title: TranslationKey; text: TranslationKey }> = [
  { icon: Search, title: 'home.feature1.title', text: 'home.feature1.text' },
  { icon: CalendarClock, title: 'home.feature2.title', text: 'home.feature2.text' },
  { icon: ShieldCheck, title: 'home.feature3.title', text: 'home.feature3.text' },
  { icon: ListChecks, title: 'home.feature4.title', text: 'home.feature4.text' },
]

export function FeaturesSection() {
  const { t } = useI18n()
  return (
    <section id="features" aria-labelledby="features-title" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
      <SectionHeading id="features-title" title={t('home.features.title')} subtitle={t('home.features.subtitle')} />
      <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {features.map((feature) => (
          <article key={feature.title} className="rounded-2xl border border-slate-100 bg-white p-7 shadow-soft transition-shadow hover:shadow-card">
            <span className="grid h-12 w-12 place-items-center rounded-xl bg-primary-50 text-primary-700">
              <feature.icon className="h-6 w-6" aria-hidden="true" />
            </span>
            <h3 className="mt-5 text-lg font-semibold">{t(feature.title)}</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">{t(feature.text)}</p>
          </article>
        ))}
      </div>
    </section>
  )
}
