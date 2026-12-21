import { cn } from '../../lib/cn'

interface SectionHeadingProps {
  title: string
  subtitle?: string
  align?: 'center' | 'left'
  id?: string
}

/** Section title with the short green underline used across the public pages. */
export function SectionHeading({ title, subtitle, align = 'center', id }: SectionHeadingProps) {
  return (
    <div className={cn('max-w-2xl', align === 'center' && 'mx-auto text-center')}>
      <h2 id={id} className="text-3xl font-semibold sm:text-4xl">
        {title}
      </h2>
      <div className={cn('mt-3 h-1 w-14 rounded-full bg-primary-500', align === 'center' && 'mx-auto')} aria-hidden="true" />
      {subtitle && <p className="mt-4 text-base text-slate-600 sm:text-lg">{subtitle}</p>}
    </div>
  )
}
