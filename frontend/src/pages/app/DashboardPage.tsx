import { Hammer } from 'lucide-react'
import { useAuth } from '../../context/useAuth'
import { usePageTitle } from '../../hooks/usePageTitle'
import type { TranslationKey } from '../../i18n/en'
import { useI18n } from '../../i18n/useI18n'

export default function DashboardPage() {
  usePageTitle('meta.dashboard')
  const { t } = useI18n()
  const { user } = useAuth()

  if (!user) {
    return null
  }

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

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <section className="rounded-2xl bg-white p-8 shadow-soft">
          <span className="grid h-14 w-14 place-items-center rounded-2xl bg-primary-50 text-primary-700">
            <Hammer className="h-7 w-7" aria-hidden="true" />
          </span>
          <h2 className="mt-5 text-xl font-semibold">{t('app.placeholder.title')}</h2>
          <p className="mt-2 leading-relaxed text-slate-600">{t('app.placeholder.text')}</p>
        </section>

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
