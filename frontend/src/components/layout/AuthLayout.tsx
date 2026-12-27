import { Check } from 'lucide-react'
import walkway from '../../assets/campus-walkway.webp'
import type { ReactNode } from 'react'
import { useI18n } from '../../i18n/useI18n'

interface AuthLayoutProps {
  title: string
  subtitle: string
  children: ReactNode
  footer: ReactNode
}

/** Split layout of the sign-in and registration pages: brand panel + form card. */
export function AuthLayout({ title, subtitle, children, footer }: AuthLayoutProps) {
  const { t } = useI18n()
  const benefits = [t('auth.side.b1'), t('auth.side.b2'), t('auth.side.b3')]

  return (
    <section className="bg-gradient-to-b from-navy-50 to-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-10 sm:px-6 lg:grid-cols-[1fr_1.1fr] lg:items-stretch lg:px-8 lg:py-16">
        <aside className="relative hidden overflow-hidden rounded-3xl bg-gradient-to-br from-navy-900 via-navy-800 to-primary-700 p-10 text-white shadow-card lg:flex lg:flex-col lg:justify-center">
          <img src={walkway} alt="" aria-hidden="true" decoding="async" className="absolute inset-0 h-full w-full object-cover opacity-25" />
          <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-br from-navy-900/90 via-navy-800/85 to-primary-700/80" />
          <div aria-hidden="true" className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-primary-400/20" />
          <div aria-hidden="true" className="absolute -bottom-20 -left-12 h-64 w-64 rounded-full bg-gold-400/15" />
          <div className="relative">
            <h2 className="text-3xl font-semibold leading-tight text-white">{t('auth.side.title')}</h2>
            <div className="mt-4 h-1 w-16 rounded-full bg-gold-400" aria-hidden="true" />
            <p className="mt-5 text-base leading-relaxed text-slate-200">{t('auth.side.text')}</p>
            <ul className="mt-8 space-y-4">
              {benefits.map((benefit) => (
                <li key={benefit} className="flex items-center gap-3 text-sm font-medium">
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-primary-500 text-white">
                    <Check className="h-4 w-4" aria-hidden="true" />
                  </span>
                  {benefit}
                </li>
              ))}
            </ul>
          </div>
        </aside>

        <div className="mx-auto w-full max-w-lg lg:max-w-none">
          <div className="rounded-2xl border-t-4 border-primary-600 bg-white p-6 shadow-card sm:p-10">
            <h1 className="text-3xl font-semibold">{title}</h1>
            <p className="mt-2 text-slate-600">{subtitle}</p>
            <div className="mt-8">{children}</div>
          </div>
          <p className="mt-6 text-center text-sm text-slate-600">{footer}</p>
        </div>
      </div>
    </section>
  )
}
