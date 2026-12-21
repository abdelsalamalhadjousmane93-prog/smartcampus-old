import { cn } from '../../lib/cn'

export function inputClasses(hasError: boolean, extra?: string): string {
  return cn(
    'block w-full rounded-lg border bg-white px-4 py-3 text-base text-navy-900 placeholder:text-slate-400',
    'transition-colors focus:outline-none focus:ring-2',
    hasError
      ? 'border-red-500 focus:border-red-600 focus:ring-red-200'
      : 'border-slate-300 focus:border-primary-600 focus:ring-primary-200',
    extra,
  )
}

export function describedBy(id: string, error?: string, hint?: string): string | undefined {
  if (error) {
    return `${id}-error`
  }
  return hint ? `${id}-hint` : undefined
}
