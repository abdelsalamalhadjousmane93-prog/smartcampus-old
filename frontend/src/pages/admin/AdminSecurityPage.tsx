import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { fetchAuditLog, fetchSecurityEvents } from '../../api/adminApi'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { PageHeader } from '../../components/ui/PageHeader'
import { Pagination } from '../../components/ui/Pagination'
import { SelectField } from '../../components/ui/SelectField'
import { EmptyState, ErrorState, LoadingState } from '../../components/ui/StateMessages'
import { TextField } from '../../components/ui/TextField'
import { useFilterState } from '../../features/admin/useAdminPaging'
import { useDebouncedValue } from '../../hooks/useDebouncedValue'
import { usePageTitle } from '../../hooks/usePageTitle'
import type { TranslationKey } from '../../i18n/en'
import { useI18n } from '../../i18n/useI18n'
import { apiMessageKey } from '../../lib/apiMessage'
import { cn } from '../../lib/cn'
import { formatDateTime } from '../../lib/format'
import type { SecurityEventType } from '../../types/admin'

type Tab = 'events' | 'audit'

export default function AdminSecurityPage() {
  usePageTitle('meta.admin.security')
  const { t } = useI18n()
  const [tab, setTab] = useState<Tab>('events')

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader title={t('admin.security.title')} subtitle={t('admin.security.subtitle')} />
      <div role="tablist" aria-label={t('admin.security.title')} className="mb-6 inline-flex rounded-xl bg-white p-1 shadow-soft">
        {(['events', 'audit'] as const).map((value) => (
          <button
            key={value}
            role="tab"
            type="button"
            aria-selected={tab === value}
            onClick={() => setTab(value)}
            className={cn(
              'rounded-lg px-5 py-2 font-heading text-sm font-medium transition-colors',
              tab === value ? 'bg-primary-600 text-white' : 'text-navy-800 hover:bg-primary-50',
            )}
          >
            {t(`admin.security.tab.${value}` as TranslationKey)}
          </button>
        ))}
      </div>
      {tab === 'events' ? <SecurityEvents /> : <AuditLog />}
    </div>
  )
}

function SecurityEvents() {
  const { t, language } = useI18n()
  const { filters, page, setPage, update, reset } = useFilterState<{ type: SecurityEventType | ''; q: string }>({ type: '', q: '' })
  const debouncedQ = useDebouncedValue(filters.q)
  const events = useQuery({
    queryKey: ['admin', 'events', { ...filters, q: debouncedQ }, page],
    queryFn: () => fetchSecurityEvents({ ...filters, q: debouncedQ, page, size: 15 }),
    placeholderData: keepPreviousData,
  })

  return (
    <>
      <section className="mb-6 rounded-2xl bg-white p-6 shadow-soft" aria-label={t('common.search')}>
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField label={t('admin.security.filter.email')} value={filters.q} onChange={(event) => update({ q: event.target.value })} />
          <SelectField label={t('admin.security.filter.type')} value={filters.type} onChange={(event) => update({ type: event.target.value as SecurityEventType | '' })}>
            <option value="">{t('common.all')}</option>
            <option value="LOGIN_FAILED">{t('admin.event.LOGIN_FAILED')}</option>
            <option value="ACCOUNT_LOCKED">{t('admin.event.ACCOUNT_LOCKED')}</option>
          </SelectField>
        </div>
        <div className="mt-4">
          <Button variant="ghost" size="sm" onClick={reset}>
            {t('common.reset')}
          </Button>
        </div>
      </section>
      <div aria-live="polite">
        {events.isPending && <LoadingState />}
        {events.isError && <ErrorState message={t(apiMessageKey(events.error))} onRetry={() => void events.refetch()} />}
        {events.data &&
          (events.data.content.length === 0 ? (
            <EmptyState message={t('admin.events.empty')} />
          ) : (
            <>
              <div className="overflow-x-auto rounded-2xl bg-white shadow-soft">
                <table className="w-full min-w-[640px] text-left text-sm">
                  <thead className="border-b border-slate-200 bg-navy-50 font-heading text-xs uppercase tracking-wide text-navy-800">
                    <tr>
                      <th scope="col" className="px-5 py-3">{t('admin.security.col.when')}</th>
                      <th scope="col" className="px-5 py-3">{t('admin.security.col.account')}</th>
                      <th scope="col" className="px-5 py-3">{t('admin.security.col.type')}</th>
                      <th scope="col" className="px-5 py-3">{t('admin.security.col.message')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {events.data.content.map((event) => (
                      <tr key={event.id}>
                        <td className="whitespace-nowrap px-5 py-3 text-slate-600">{formatDateTime(event.createdAt, language)}</td>
                        <td className="px-5 py-3 font-medium text-navy-900">{event.userEmail}</td>
                        <td className="px-5 py-3">
                          <Badge tone={event.type === 'ACCOUNT_LOCKED' ? 'danger' : 'gold'}>{t(`admin.event.${event.type}` as TranslationKey)}</Badge>
                        </td>
                        <td className="px-5 py-3 text-slate-600">{event.message}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <Pagination page={events.data.page} totalPages={events.data.totalPages} onChange={setPage} />
            </>
          ))}
      </div>
    </>
  )
}

function AuditLog() {
  const { t, language } = useI18n()
  const [page, setPage] = useState(0)
  const audit = useQuery({ queryKey: ['admin', 'audit', page], queryFn: () => fetchAuditLog(page, 15), placeholderData: keepPreviousData })

  return (
    <div aria-live="polite">
      {audit.isPending && <LoadingState />}
      {audit.isError && <ErrorState message={t(apiMessageKey(audit.error))} onRetry={() => void audit.refetch()} />}
      {audit.data &&
        (audit.data.content.length === 0 ? (
          <EmptyState message={t('admin.audit.empty')} />
        ) : (
          <>
            <div className="overflow-x-auto rounded-2xl bg-white shadow-soft">
              <table className="w-full min-w-[720px] text-left text-sm">
                <thead className="border-b border-slate-200 bg-navy-50 font-heading text-xs uppercase tracking-wide text-navy-800">
                  <tr>
                    <th scope="col" className="px-5 py-3">{t('admin.security.col.when')}</th>
                    <th scope="col" className="px-5 py-3">{t('admin.audit.col.admin')}</th>
                    <th scope="col" className="px-5 py-3">{t('admin.audit.col.action')}</th>
                    <th scope="col" className="px-5 py-3">{t('admin.audit.col.details')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {audit.data.content.map((entry) => (
                    <tr key={entry.id}>
                      <td className="whitespace-nowrap px-5 py-3 text-slate-600">{formatDateTime(entry.createdAt, language)}</td>
                      <td className="px-5 py-3 font-medium text-navy-900">{entry.adminEmail}</td>
                      <td className="px-5 py-3">
                        <Badge tone="info">{t(`admin.action.${entry.action}` as TranslationKey)}</Badge>
                      </td>
                      <td className="px-5 py-3 text-slate-600">{entry.details ?? `${entry.targetType} #${entry.targetId ?? ''}`}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination page={audit.data.page} totalPages={audit.data.totalPages} onChange={setPage} />
          </>
        ))}
    </div>
  )
}
