import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { LockOpen, UserCheck, UserX } from 'lucide-react'
import { useState } from 'react'
import { changeUserRole, fetchAdminUsers, setUserActive, unlockUser } from '../../api/adminApi'
import { Alert } from '../../components/ui/Alert'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog'
import { PageHeader } from '../../components/ui/PageHeader'
import { Pagination } from '../../components/ui/Pagination'
import { SelectField } from '../../components/ui/SelectField'
import { EmptyState, ErrorState, LoadingState } from '../../components/ui/StateMessages'
import { TextField } from '../../components/ui/TextField'
import { useAuth } from '../../context/useAuth'
import { useFilterState } from '../../features/admin/useAdminPaging'
import { useDebouncedValue } from '../../hooks/useDebouncedValue'
import { usePageTitle } from '../../hooks/usePageTitle'
import type { TranslationKey } from '../../i18n/en'
import { useI18n } from '../../i18n/useI18n'
import { apiMessageKey } from '../../lib/apiMessage'
import { formatDateTime } from '../../lib/format'
import type { AdminUser } from '../../types/admin'
import type { Role } from '../../types/api'

const ROLES: Role[] = ['STUDENT', 'STAFF', 'ADMIN']

interface Filters {
  q: string
  role: Role | ''
  active: string
}

const emptyFilters: Filters = { q: '', role: '', active: '' }

type Pending = { kind: 'role'; user: AdminUser; role: Role } | { kind: 'status'; user: AdminUser }

export default function AdminUsersPage() {
  usePageTitle('meta.admin.users')
  const { t, language } = useI18n()
  const { user: me } = useAuth()
  const queryClient = useQueryClient()
  const { filters, page, setPage, update, reset } = useFilterState<Filters>(emptyFilters)
  const debouncedQ = useDebouncedValue(filters.q)
  const [pending, setPending] = useState<Pending | null>(null)
  const [notice, setNotice] = useState<{ tone: 'success' | 'error'; text: string } | null>(null)

  const users = useQuery({
    queryKey: ['admin', 'users', { ...filters, q: debouncedQ }, page],
    queryFn: () => fetchAdminUsers({ ...filters, q: debouncedQ, page, size: 10 }),
    placeholderData: keepPreviousData,
  })

  const done = async (text: string) => {
    setNotice({ tone: 'success', text })
    await queryClient.invalidateQueries({ queryKey: ['admin'] })
  }
  const fail = (error: unknown) => setNotice({ tone: 'error', text: t(apiMessageKey(error)) })

  const apply = useMutation({
    mutationFn: (action: Pending) =>
      action.kind === 'role' ? changeUserRole(action.user.id, action.role) : setUserActive(action.user.id, !action.user.active),
    onSuccess: (_, action) => done(t(action.kind === 'role' ? 'admin.users.roleChanged' : action.user.active ? 'admin.users.deactivated' : 'admin.users.activated')),
    onError: fail,
    onSettled: () => setPending(null),
  })
  const unlock = useMutation({
    mutationFn: (id: number) => unlockUser(id),
    onSuccess: () => done(t('admin.users.unlocked')),
    onError: fail,
  })

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader title={t('admin.users.title')} subtitle={t('admin.users.subtitle')} />

      <section className="mb-6 rounded-2xl bg-white p-6 shadow-soft" aria-label={t('common.search')}>
        <div className="grid gap-5 sm:grid-cols-3">
          <TextField label={t('admin.users.filter.search')} value={filters.q} onChange={(event) => update({ q: event.target.value })} />
          <SelectField label={t('admin.users.col.role')} value={filters.role} onChange={(event) => update({ role: event.target.value as Role | '' })}>
            <option value="">{t('common.all')}</option>
            {ROLES.map((role) => (
              <option key={role} value={role}>
                {t(`app.role.${role}` as TranslationKey)}
              </option>
            ))}
          </SelectField>
          <SelectField label={t('admin.filter.status')} value={filters.active} onChange={(event) => update({ active: event.target.value })}>
            <option value="">{t('common.all')}</option>
            <option value="true">{t('admin.status.active')}</option>
            <option value="false">{t('admin.status.inactive')}</option>
          </SelectField>
        </div>
        <div className="mt-4">
          <Button variant="ghost" size="sm" onClick={reset}>
            {t('common.reset')}
          </Button>
        </div>
      </section>

      {notice && (
        <div className="mb-6">
          <Alert tone={notice.tone}>{notice.text}</Alert>
        </div>
      )}

      <div aria-live="polite">
        {users.isPending && <LoadingState />}
        {users.isError && <ErrorState message={t(apiMessageKey(users.error))} onRetry={() => void users.refetch()} />}
        {users.data &&
          (users.data.content.length === 0 ? (
            <EmptyState message={t('admin.users.empty')} />
          ) : (
            <>
              <div className="overflow-x-auto rounded-2xl bg-white shadow-soft">
                <table className="w-full min-w-[800px] text-left text-sm">
                  <thead className="border-b border-slate-200 bg-navy-50 font-heading text-xs uppercase tracking-wide text-navy-800">
                    <tr>
                      <th scope="col" className="px-5 py-3">{t('admin.users.col.user')}</th>
                      <th scope="col" className="px-5 py-3">{t('admin.users.col.role')}</th>
                      <th scope="col" className="px-5 py-3">{t('admin.filter.status')}</th>
                      <th scope="col" className="px-5 py-3">{t('admin.users.col.since')}</th>
                      <th scope="col" className="px-5 py-3 text-right">{t('bookings.col.actions')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {users.data.content.map((row) => {
                      const self = row.id === me?.id
                      return (
                        <tr key={row.id} className="hover:bg-primary-50/40">
                          <td className="px-5 py-4">
                            <p className="font-semibold text-navy-900">
                              {row.firstName} {row.lastName}
                              {self && <span className="ml-2 text-xs font-normal text-slate-500">({t('admin.users.you')})</span>}
                            </p>
                            <p className="text-xs text-slate-500">{row.email}</p>
                          </td>
                          <td className="px-5 py-4">
                            <select
                              aria-label={`${t('admin.users.col.role')} ${row.email}`}
                              value={row.role}
                              disabled={self}
                              onChange={(event) => {
                                const role = event.target.value as Role
                                if (role !== row.role) setPending({ kind: 'role', user: row, role })
                              }}
                              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm disabled:cursor-not-allowed disabled:bg-slate-50"
                            >
                              {ROLES.map((role) => (
                                <option key={role} value={role}>
                                  {t(`app.role.${role}` as TranslationKey)}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="px-5 py-4">
                            <div className="flex flex-wrap gap-1.5">
                              <Badge tone={row.active ? 'success' : 'neutral'}>{t(row.active ? 'admin.status.active' : 'admin.status.inactive')}</Badge>
                              {row.locked && <Badge tone="danger">{t('admin.users.locked')}</Badge>}
                            </div>
                          </td>
                          <td className="whitespace-nowrap px-5 py-4 text-slate-600">{formatDateTime(row.createdAt, language)}</td>
                          <td className="px-5 py-4">
                            <div className="flex justify-end gap-2">
                              {row.locked && (
                                <Button variant="outline" size="sm" onClick={() => unlock.mutate(row.id)} disabled={unlock.isPending}>
                                  <LockOpen className="h-4 w-4" aria-hidden="true" />
                                  {t('admin.users.unlock')}
                                </Button>
                              )}
                              <Button
                                variant="ghost"
                                size="sm"
                                disabled={self}
                                aria-label={`${t(row.active ? 'admin.users.deactivate' : 'admin.users.activate')} ${row.email}`}
                                onClick={() => setPending({ kind: 'status', user: row })}
                              >
                                {row.active ? <UserX className="h-4 w-4" aria-hidden="true" /> : <UserCheck className="h-4 w-4" aria-hidden="true" />}
                                {t(row.active ? 'admin.users.deactivate' : 'admin.users.activate')}
                              </Button>
                            </div>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
              <Pagination page={users.data.page} totalPages={users.data.totalPages} onChange={setPage} />
            </>
          ))}
      </div>

      <ConfirmDialog
        open={pending !== null}
        title={pending?.kind === 'role' ? t('admin.users.role.title') : pending?.user.active ? t('admin.users.deactivate.title') : t('admin.users.activate.title')}
        description={
          pending?.kind === 'role'
            ? `${pending.user.email}: ${t(`app.role.${pending.user.role}` as TranslationKey)} → ${t(`app.role.${pending.role}` as TranslationKey)}`
            : pending?.user.active
              ? t('admin.users.deactivate.text')
              : t('admin.users.activate.text')
        }
        confirmLabel={t('common.confirm')}
        cancelLabel={t('common.cancel')}
        busy={apply.isPending}
        onConfirm={() => pending && apply.mutate(pending)}
        onCancel={() => setPending(null)}
      />
    </div>
  )
}
