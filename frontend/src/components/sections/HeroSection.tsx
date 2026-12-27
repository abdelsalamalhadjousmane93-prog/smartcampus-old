import { Check } from 'lucide-react'
import walkway from '../../assets/campus-walkway.webp'
import { useI18n } from '../../i18n/useI18n'
import { LinkButton } from '../ui/LinkButton'
import { BookingPreview } from './BookingPreview'

export function HeroSection() {
  const { t } = useI18n()
  const points = [t('home.hero.point1'), t('home.hero.point2'), t('home.hero.point3')]

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-navy-50 to-white">
      <div aria-hidden="true" className="absolute -left-24 top-10 h-72 w-72 rounded-full bg-primary-100/70 blur-3xl" />
      <div aria-hidden="true" className="absolute right-10 top-24 h-56 w-56 rounded-full bg-gold-100/80 blur-3xl" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:gap-8 lg:px-8 lg:py-24">
        <div>
          <span className="inline-flex items-center rounded-full bg-primary-100 px-4 py-1.5 font-heading text-sm font-medium text-primary-800">
            {t('home.hero.badge')}
          </span>
          <h1 className="mt-6 text-4xl font-semibold leading-tight text-primary-700 sm:text-5xl">{t('home.hero.title')}</h1>
          <div className="mt-5 h-1 w-20 rounded-full bg-gold-400" aria-hidden="true" />
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-slate-600">{t('home.hero.text')}</p>

          <div className="mt-8 flex flex-wrap gap-4">
            <LinkButton to="/register" size="lg">
              {t('nav.getStarted')}
            </LinkButton>
            <LinkButton to="/login" variant="outline" size="lg">
              {t('nav.signIn')}
            </LinkButton>
          </div>

          <ul className="mt-10 space-y-3">
            {points.map((point) => (
              <li key={point} className="flex items-center gap-3 text-sm font-medium text-navy-800 sm:text-base">
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-primary-600 text-white">
                  <Check className="h-4 w-4" aria-hidden="true" />
                </span>
                {point}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative pb-6 lg:pb-14 lg:pl-4">
          <div aria-hidden="true" className="absolute -right-3 -top-3 hidden h-full w-full rounded-[2rem] border-4 border-primary-200 lg:block" />
          <img
            src={walkway}
            alt={t('home.hero.photo.alt')}
            width={1110}
            height={740}
            fetchPriority="high"
            decoding="async"
            className="relative aspect-[4/3] w-full rounded-[2rem] object-cover shadow-card"
          />
          <div className="relative -mt-12 px-3 sm:px-8 lg:absolute lg:-bottom-2 lg:-left-6 lg:mt-0 lg:w-[19rem] lg:scale-[0.82] lg:px-0 lg:origin-bottom-left">
            <BookingPreview />
          </div>
        </div>
      </div>
    </section>
  )
}
