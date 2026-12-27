import { Inbox, Loader2, TriangleAlert } from 'lucide-react'
import type { ReactNode } from 'react'
import { useI18n } from '../../i18n/useI18n'
import { Button } from './Button'

export function LoadingState() {
  const { t } = useI18n()
  return (
    <div role="status" className="flex items-center justify-center gap-3 py-16 text-slate-600">
      <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
      {t('common.loading')}
    </div>
  )
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  const { t } = useI18n()
  return (
    <div role="alert" className="flex flex-col items-center gap-4 rounded-2xl border border-red-200 bg-red-50 px-6 py-10 text-center">
      <TriangleAlert className="h-8 w-8 text-red-700" aria-hidden="true" />
      <p className="max-w-md text-sm text-red-800">{message}</p>
      {onRetry && (
        <Button variant="outline" size="sm" onClick={onRetry}>
          {t('common.retry')}
        </Button>
      )}
    </div>
  )
}

export function EmptyState({ message, action }: { message: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
      <Inbox className="h-9 w-9 text-slate-400" aria-hidden="true" />
      <p className="text-sm text-slate-600">{message}</p>
      {action}
    </div>
  )
}
