import { useI18n } from '../../i18n/useI18n'
import type { TranslationKey } from '../../i18n/en'
import { SectionHeading } from '../ui/SectionHeading'

const steps: Array<{ number: string; title: TranslationKey; text: TranslationKey; tone: string }> = [
  { number: '01', title: 'how.step1.title', text: 'how.step1.text', tone: 'bg-navy-900 text-white [&_p]:text-slate-300 [&_.num]:text-primary-300' },
  { number: '02', title: 'how.step2.title', text: 'how.step2.text', tone: 'bg-primary-600 text-white [&_p]:text-primary-50 [&_.num]:text-primary-200' },
  { number: '03', title: 'how.step3.title', text: 'how.step3.text', tone: 'bg-primary-100 text-navy-900 [&_p]:text-navy-700 [&_.num]:text-primary-600' },
  { number: '04', title: 'how.step4.title', text: 'how.step4.text', tone: 'bg-gold-100 text-navy-900 [&_p]:text-navy-700 [&_.num]:text-amber-600' },
]

export function HowItWorksSection() {
  const { t } = useI18n()
  return (
    <section aria-labelledby="how-title" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
      <SectionHeading id="how-title" title={t('how.title')} subtitle={t('how.subtitle')} />
      <ol className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map((step) => (
          <li key={step.number} className={`relative rounded-2xl p-7 shadow-soft ${step.tone}`}>
            <span className="num font-heading text-5xl font-bold opacity-90" aria-hidden="true">
              {step.number}
            </span>
            <h3 className="mt-4 text-lg font-semibold text-inherit">{t(step.title)}</h3>
            <p className="mt-2 text-sm leading-relaxed">{t(step.text)}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}
