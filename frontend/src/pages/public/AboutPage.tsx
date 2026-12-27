import { Lightbulb, ShieldCheck, Sparkles } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import graduation from '../../assets/campus-graduation.jpg'
import library from '../../assets/campus-library.jpg'
import { CtaSection } from '../../components/sections/CtaSection'
import { HowItWorksSection } from '../../components/sections/HowItWorksSection'
import { PageHero } from '../../components/sections/PageHero'
import { SectionHeading } from '../../components/ui/SectionHeading'
import { team } from '../../config/site'
import { usePageTitle } from '../../hooks/usePageTitle'
import type { TranslationKey } from '../../i18n/en'
import { useI18n } from '../../i18n/useI18n'

const values: Array<{ icon: LucideIcon; title: TranslationKey; text: TranslationKey }> = [
  { icon: Sparkles, title: 'about.value1.title', text: 'about.value1.text' },
  { icon: ShieldCheck, title: 'about.value2.title', text: 'about.value2.text' },
  { icon: Lightbulb, title: 'about.value3.title', text: 'about.value3.text' },
]

export default function AboutPage() {
  usePageTitle('meta.about')
  const { t } = useI18n()

  return (
    <>
      <PageHero title={t('about.hero.title')} text={t('about.hero.text')} />

      <section aria-labelledby="story-title" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid items-start gap-12 lg:grid-cols-[1.1fr_1fr]">
          <div>
            <h2 id="story-title" className="text-3xl font-semibold text-primary-700">
              {t('about.story.title')}
            </h2>
            <div className="mt-3 h-1 w-14 rounded-full bg-primary-500" aria-hidden="true" />
            <div className="mt-6 space-y-4 text-base leading-relaxed text-slate-600">
              <p>{t('about.story.p1')}</p>
              <p>{t('about.story.p2')}</p>
              <p>{t('about.story.p3')}</p>
            </div>
          </div>
          <div className="relative mx-auto w-full max-w-md pb-10 pr-10">
            <div aria-hidden="true" className="absolute -right-2 top-6 h-full w-full rounded-3xl border-4 border-primary-200" />
            <img
              src={graduation}
              alt={t('about.photo1.alt')}
              width={331}
              height={220}
              loading="lazy"
              className="relative aspect-[3/2] w-[88%] rounded-3xl object-cover shadow-card"
            />
            <img
              src={library}
              alt={t('about.photo2.alt')}
              width={367}
              height={220}
              loading="lazy"
              className="absolute bottom-0 right-0 aspect-[3/2] w-[58%] rounded-2xl border-4 border-white object-cover shadow-card"
            />
            <p className="absolute -left-3 top-4 rounded-xl bg-navy-900 px-4 py-2 font-heading text-sm font-semibold text-white shadow-card">
              <span className="text-gold-400">2026</span> - ENSA Khouribga
            </p>
          </div>
        </div>
      </section>

      <section aria-labelledby="mission-title" className="bg-primary-50/70 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading id="mission-title" title={t('about.mission.title')} subtitle={t('about.mission.subtitle')} />
          <div className="mt-14 grid gap-6 md:grid-cols-3">
            {values.map((value) => (
              <article key={value.title} className="rounded-2xl bg-white p-8 text-center shadow-soft">
                <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-primary-50 text-primary-700">
                  <value.icon className="h-7 w-7" aria-hidden="true" />
                </span>
                <h3 className="mt-5 text-xl font-semibold text-primary-700">{t(value.title)}</h3>
                <p className="mt-3 text-sm leading-relaxed text-slate-600">{t(value.text)}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <HowItWorksSection />

      <section aria-labelledby="team-title" className="bg-navy-50 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading id="team-title" title={t('about.team.title')} subtitle={t('about.team.subtitle')} />
          <ul className="mt-12 grid gap-6 md:grid-cols-3">
            {team.map((member) => (
              <li key={member.name} className="rounded-2xl bg-white p-8 text-center shadow-soft">
                <span
                  aria-hidden="true"
                  className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-gradient-to-br from-primary-500 to-navy-700 font-heading text-2xl font-semibold text-white"
                >
                  {member.initials}
                </span>
                <h3 className="mt-5 text-lg font-semibold">{member.name}</h3>
                <p className="mt-1 text-sm text-slate-600">{t(member.roleKey)}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <CtaSection />
    </>
  )
}
