import { useI18n } from '../../i18n/useI18n'
import type { TranslationKey } from '../../i18n/en'
import { SectionHeading } from '../ui/SectionHeading'

const facts: Array<{ value: TranslationKey; label: TranslationKey }> = [
  { value: 'facts.f1.value', label: 'facts.f1.label' },
  { value: 'facts.f2.value', label: 'facts.f2.label' },
  { value: 'facts.f3.value', label: 'facts.f3.label' },
  { value: 'facts.f4.value', label: 'facts.f4.label' },
]

export function FactsSection() {
  const { t } = useI18n()
  return (
    <section aria-labelledby="facts-title" className="bg-navy-50 py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading id="facts-title" title={t('facts.title')} />
        <dl className="mt-12 grid gap-px overflow-hidden rounded-2xl bg-navy-100 shadow-soft sm:grid-cols-2 lg:grid-cols-4">
          {facts.map((fact) => (
            <div key={fact.value} className="flex flex-col bg-white px-6 py-8 text-center">
              <dt className="order-2 mt-2 text-sm text-slate-600">{t(fact.label)}</dt>
              <dd className="font-heading text-3xl font-bold text-primary-700">{t(fact.value)}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
