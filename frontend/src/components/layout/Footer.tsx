import { Link } from 'react-router-dom'
import { site } from '../../config/site'
import { useI18n } from '../../i18n/useI18n'
import { LinkButton } from '../ui/LinkButton'
import { Logo } from '../ui/Logo'

const linkClass = 'text-sm text-slate-300 transition-colors hover:text-white'

export function Footer() {
  const { t } = useI18n()
  const year = new Date().getFullYear()

  return (
    <footer className="bg-navy-900 text-slate-300">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr] lg:px-8">
        <div className="max-w-md">
          <Logo inverted />
          <p className="mt-5 text-sm leading-relaxed text-slate-300">{t('footer.tagline')}</p>
          <LinkButton to="/contact" variant="gold" className="mt-6">
            {t('footer.contactCta')}
          </LinkButton>
        </div>

        <nav aria-labelledby="footer-links">
          <h2 id="footer-links" className="font-heading text-lg font-semibold text-white">
            {t('footer.usefulLinks')}
          </h2>
          <ul className="mt-5 space-y-3">
            <li>
              <Link to="/" className={linkClass}>
                {t('nav.home')}
              </Link>
            </li>
            <li>
              <Link to="/about" className={linkClass}>
                {t('nav.about')}
              </Link>
            </li>
            <li>
              <Link to="/contact" className={linkClass}>
                {t('nav.contact')}
              </Link>
            </li>
            <li>
              <Link to="/login" className={linkClass}>
                {t('nav.signIn')}
              </Link>
            </li>
          </ul>
        </nav>

        <nav aria-labelledby="footer-resources">
          <h2 id="footer-resources" className="font-heading text-lg font-semibold text-white">
            {t('footer.resources')}
          </h2>
          <ul className="mt-5 space-y-3">
            <li>
              <Link to="/privacy-policy" className={linkClass}>
                {t('footer.privacy')}
              </Link>
            </li>
            <li>
              <Link to="/terms" className={linkClass}>
                {t('footer.terms')}
              </Link>
            </li>
          </ul>
        </nav>
      </div>

      <div className="border-t border-white/10">
        <p className="mx-auto max-w-7xl px-4 py-6 text-center text-sm text-slate-400 sm:px-6 lg:px-8">
          &copy; {year} {site.name} - {site.institution}. {t('footer.rights')}
        </p>
      </div>
    </footer>
  )
}
