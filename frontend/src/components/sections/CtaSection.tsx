import { useAuth } from '../../context/useAuth'
import { useI18n } from '../../i18n/useI18n'
import { LinkButton } from '../ui/LinkButton'

export function CtaSection() {
  const { t } = useI18n()
  const { isAuthenticated } = useAuth()
  return (
    <section aria-labelledby="cta-title" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-navy-900 via-navy-800 to-primary-700 px-8 py-14 text-center shadow-card sm:px-16">
        <div aria-hidden="true" className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-primary-400/20" />
        <div aria-hidden="true" className="absolute -bottom-20 -left-10 h-56 w-56 rounded-full bg-primary-400/15" />
        <h2 id="cta-title" className="relative text-3xl font-semibold text-white sm:text-4xl">
          {t('cta.title')}
        </h2>
        <p className="relative mx-auto mt-4 max-w-xl text-base text-slate-200 sm:text-lg">{t('cta.text')}</p>
        <div className="relative mt-8 flex flex-wrap justify-center gap-4">
          {isAuthenticated ? (
            <LinkButton to="/app" variant="gold" size="lg">
              {t('nav.dashboard')}
            </LinkButton>
          ) : (
            <>
              <LinkButton to="/register" variant="gold" size="lg">
                {t('cta.register')}
              </LinkButton>
              <LinkButton to="/login" variant="light" size="lg">
                {t('cta.signIn')}
              </LinkButton>
            </>
          )}
        </div>
      </div>
    </section>
  )
}
