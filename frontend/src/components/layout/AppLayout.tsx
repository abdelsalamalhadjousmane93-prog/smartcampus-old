import { LogOut, Menu, X } from 'lucide-react'
import { useState } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../../context/useAuth'
import { useI18n } from '../../i18n/useI18n'
import type { TranslationKey } from '../../i18n/en'
import { cn } from '../../lib/cn'
import { Button } from '../ui/Button'
import { Logo } from '../ui/Logo'
import { LanguageSwitcher } from './LanguageSwitcher'
import { navigationFor } from './navigation'

/** Shell of the authenticated area: sidebar, top bar and page content. */
export function AppLayout() {
  const { user, logout } = useAuth()
  const { t } = useI18n()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  if (!user) {
    return null
  }

  const initials = `${user.firstName.charAt(0)}${user.lastName.charAt(0)}`.toUpperCase()
  const roleLabel = t(`app.role.${user.role}` as TranslationKey)

  return (
    <div className="min-h-screen bg-navy-50">
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-40 w-64 border-r border-slate-200 bg-white transition-transform lg:translate-x-0',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <div className="flex h-20 items-center justify-between border-b border-slate-100 px-6">
          <Logo />
          <button
            type="button"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-navy-50 lg:hidden"
            aria-label={t('app.closeMenu')}
            onClick={() => setSidebarOpen(false)}
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
        <nav aria-label={t('app.nav.main')} className="space-y-1 p-4">
          {navigationFor(user.role).map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 rounded-xl px-4 py-3 font-heading text-sm font-medium transition-colors',
                  isActive ? 'bg-primary-600 text-white shadow-soft' : 'text-navy-800 hover:bg-primary-50 hover:text-primary-800',
                )
              }
            >
              <item.icon className="h-5 w-5" aria-hidden="true" />
              {t(item.labelKey)}
            </NavLink>
          ))}
        </nav>
      </aside>

      {sidebarOpen && <div className="fixed inset-0 z-30 bg-navy-950/40 lg:hidden" aria-hidden="true" onClick={() => setSidebarOpen(false)} />}

      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 flex h-20 items-center gap-4 border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:px-8">
          <button
            type="button"
            className="rounded-lg p-2 text-navy-900 hover:bg-navy-50 lg:hidden"
            aria-label={t('app.openMenu')}
            onClick={() => setSidebarOpen(true)}
          >
            <Menu className="h-6 w-6" aria-hidden="true" />
          </button>

          <div className="ml-auto flex items-center gap-3 sm:gap-5">
            <LanguageSwitcher />
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-full bg-primary-600 font-heading text-sm font-semibold text-white" aria-hidden="true">
                {initials}
              </span>
              <div className="hidden text-left leading-tight sm:block">
                <p className="text-sm font-semibold text-navy-900">
                  {user.firstName} {user.lastName}
                </p>
                <p className="text-xs uppercase tracking-wide text-slate-500">{roleLabel}</p>
              </div>
            </div>
            <Button variant="ghost" size="sm" onClick={logout}>
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">{t('app.logout')}</span>
              <span className="sr-only sm:hidden">{t('app.logout')}</span>
            </Button>
          </div>
        </header>

        <main className="p-4 sm:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
