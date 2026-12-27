import type { ReactNode } from 'react'

interface PageHeaderProps {
  title: string
  subtitle?: string
  actions?: ReactNode
}

/** Title block of the pages of the authenticated area. */
export function PageHeader({ title, subtitle, actions }: PageHeaderProps) {
  return (
    <header className="mb-8 flex flex-wrap items-start justify-between gap-4">
      <div>
        <h1 className="text-3xl font-semibold">{title}</h1>
        <div className="mt-3 h-1 w-14 rounded-full bg-gold-400" aria-hidden="true" />
        {subtitle && <p className="mt-4 max-w-2xl text-slate-600">{subtitle}</p>}
      </div>
      {actions}
    </header>
  )
}
