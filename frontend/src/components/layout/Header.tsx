import { Menu, X } from 'lucide-react'
import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { useAuth } from '../../context/useAuth'
import { useI18n } from '../../i18n/useI18n'
import { cn } from '../../lib/cn'
import { DropdownMenu } from '../ui/DropdownMenu'
import { LinkButton } from '../ui/LinkButton'
import { Logo } from '../ui/Logo'
import { LanguageSwitcher } from './LanguageSwitcher'

const desktopLink = ({ isActive }: { isActive: boolean }) =>
  cn(
    'border-b-2 py-1 font-heading text-[15px] font-medium transition-colors hover:text-primary-700',
    isActive ? 'border-primary-600 text-primary-700' : 'border-transparent text-navy-900',
  )

const mobileLink = ({ isActive }: { isActive: boolean }) =>
  cn(
    'block rounded-lg px-3 py-2.5 font-heading text-base font-medium',
    isActive ? 'bg-primary-50 text-primary-800' : 'text-navy-900 hover:bg-navy-50',
  )

export function Header() {
  const { t } = useI18n()
  const { isAuthenticated } = useAuth()
  const [menuOpen, setMenuOpen] = useState(false)
  const closeMenu = () => setMenuOpen(false)

  const spaces = [
    { label: t('nav.spaces.student'), to: '/#student' },
    { label: t('nav.spaces.staff'), to: '/#staff' },
    { label: t('nav.spaces.admin'), to: '/#admin' },
  ]

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
        <Logo />

        <nav aria-label={t('nav.main')} className="hidden items-center gap-8 lg:flex">
          <NavLink to="/" end className={desktopLink}>
            {t('nav.home')}
          </NavLink>
          <DropdownMenu label={t('nav.spaces')} items={spaces} />
          <NavLink to="/about" className={desktopLink}>
            {t('nav.about')}
          </NavLink>
          <NavLink to="/contact" className={desktopLink}>
            {t('nav.contact')}
          </NavLink>
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <LanguageSwitcher />
          {isAuthenticated ? (
            <LinkButton to="/app">{t('nav.dashboard')}</LinkButton>
          ) : (
            <>
              <LinkButton to="/login" variant="outline">
                {t('nav.signIn')}
              </LinkButton>
              <LinkButton to="/register">{t('nav.getStarted')}</LinkButton>
            </>
          )}
        </div>

        <button
          type="button"
          className="rounded-lg p-2 text-navy-900 hover:bg-navy-50 lg:hidden"
          aria-expanded={menuOpen}
          aria-controls="mobile-navigation"
          aria-label={menuOpen ? t('nav.closeMenu') : t('nav.openMenu')}
          onClick={() => setMenuOpen((current) => !current)}
        >
          {menuOpen ? <X className="h-6 w-6" aria-hidden="true" /> : <Menu className="h-6 w-6" aria-hidden="true" />}
        </button>
      </div>

      {menuOpen && (
        <nav id="mobile-navigation" aria-label={t('nav.main')} className="border-t border-slate-100 bg-white px-4 pb-6 pt-3 lg:hidden">
          <NavLink to="/" end className={mobileLink} onClick={closeMenu}>
            {t('nav.home')}
          </NavLink>
          {spaces.map((space) => (
            <Link key={space.to} to={space.to} onClick={closeMenu} className="block rounded-lg px-3 py-2.5 pl-6 text-sm font-medium text-slate-600 hover:bg-navy-50">
              {space.label}
            </Link>
          ))}
          <NavLink to="/about" className={mobileLink} onClick={closeMenu}>
            {t('nav.about')}
          </NavLink>
          <NavLink to="/contact" className={mobileLink} onClick={closeMenu}>
            {t('nav.contact')}
          </NavLink>
          <div className="mt-4 flex flex-col gap-3 border-t border-slate-100 pt-4">
            <LanguageSwitcher />
            {isAuthenticated ? (
              <LinkButton to="/app" onClick={closeMenu}>
                {t('nav.dashboard')}
              </LinkButton>
            ) : (
              <>
                <LinkButton to="/login" variant="outline" onClick={closeMenu}>
                  {t('nav.signIn')}
                </LinkButton>
                <LinkButton to="/register" onClick={closeMenu}>
                  {t('nav.getStarted')}
                </LinkButton>
              </>
            )}
          </div>
        </nav>
      )}
    </header>
  )
}
