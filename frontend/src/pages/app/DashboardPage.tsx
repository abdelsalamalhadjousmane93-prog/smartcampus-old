import { ArrowRight, Hammer } from 'lucide-react'
import { Link } from 'react-router-dom'
import { navigationFor } from '../../components/layout/navigation'
import { useAuth } from '../../context/useAuth'
import { lazy, Suspense } from 'react'
import { LoadingState } from '../../components/ui/StateMessages'
import { usePageTitle } from '../../hooks/usePageTitle'
import type { TranslationKey } from '../../i18n/en'
import { useI18n } from '../../i18n/useI18n'

const AdminDashboardPage = lazy(() => import('../admin/AdminDashboardPage'))
const StudentDashboardPage = lazy(() => import('../student/StudentDashboardPage'))

export default function DashboardPage() {
  const { user: current } = useAuth()
  if (current?.role === 'ADMIN') {
    return (
      <Suspense fallback={<LoadingState />}>
        <AdminDashboardPage />
      </Suspense>
    )
  }
  if (current?.role === 'STUDENT') {
    return (
      <Suspense fallback={<LoadingState />}>
        <StudentDashboardPage />
      </Suspense>
    )
  }
  return <UserDashboard />
}

function UserDashboard() {
  usePageTitle('meta.dashboard')
  const { t } = useI18n()
  const { user } = useAuth()

  if (!user) {
    return null
  }

  const quickActions = navigationFor(user.role).filter((item) => item.to !== '/app')

  const details: Array<{ label: TranslationKey; value: string }> = [
    { label: 'app.account.name', value: `${user.firstName} ${user.lastName}` },
    { label: 'app.account.email', value: user.email },
    { label: 'app.account.role', value: t(`app.role.${user.role}` as TranslationKey) },
  ]

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <header>
        <h1 className="text-3xl font-semibold">
          {t('app.welcome')}, {user.firstName}
        </h1>
        <div className="mt-3 h-1 w-14 rounded-full bg-gold-400" aria-hidden="true" />
      </header>

      {quickActions.length > 0 && (
        <section aria-labelledby="quick-actions-title">
          <h2 id="quick-actions-title" className="mb-4 text-xl font-semibold">
            {t('dashboard.quickActions')}
          </h2>
          <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {quickActions.map((action) => (
              <li key={action.to}>
                <Link
                  to={action.to}
                  className="group flex h-full flex-col rounded-2xl bg-white p-6 shadow-soft transition-shadow hover:shadow-card"
                >
                  <span className="grid h-12 w-12 place-items-center rounded-xl bg-primary-50 text-primary-700">
                    <action.icon className="h-6 w-6" aria-hidden="true" />
                  </span>
                  <span className="mt-4 font-heading text-base font-semibold text-navy-900">{t(action.labelKey)}</span>
                  {action.descriptionKey && <span className="mt-1 text-sm text-slate-600">{t(action.descriptionKey)}</span>}
                  <ArrowRight className="mt-4 h-4 w-4 text-primary-700 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className={quickActions.length > 0 ? 'grid gap-6' : 'grid gap-6 lg:grid-cols-[1.4fr_1fr]'}>
        {quickActions.length === 0 && (
          <section className="rounded-2xl bg-white p-8 shadow-soft">
            <span className="grid h-14 w-14 place-items-center rounded-2xl bg-primary-50 text-primary-700">
              <Hammer className="h-7 w-7" aria-hidden="true" />
            </span>
            <h2 className="mt-5 text-xl font-semibold">{t('app.placeholder.title')}</h2>
            <p className="mt-2 leading-relaxed text-slate-600">{t('app.placeholder.text')}</p>
          </section>
        )}

        <section className="rounded-2xl bg-white p-8 shadow-soft" aria-labelledby="account-title">
          <h2 id="account-title" className="text-xl font-semibold">
            {t('app.account.title')}
          </h2>
          <dl className="mt-5 space-y-4">
            {details.map((detail) => (
              <div key={detail.label}>
                <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">{t(detail.label)}</dt>
                <dd className="mt-0.5 break-all text-sm font-medium text-navy-900">{detail.value}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
    </div>
  )
}
