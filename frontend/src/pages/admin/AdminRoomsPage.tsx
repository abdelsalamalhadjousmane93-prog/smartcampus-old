import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Pencil, Plus, Power, PowerOff } from 'lucide-react'
import { useState } from 'react'
import { fetchAdminRooms, fetchBuildings, fetchUpcomingBookings, setRoomActive } from '../../api/adminApi'
import { Alert } from '../../components/ui/Alert'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog'
import { Modal } from '../../components/ui/Modal'
import { PageHeader } from '../../components/ui/PageHeader'
import { Pagination } from '../../components/ui/Pagination'
import { SelectField } from '../../components/ui/SelectField'
import { EmptyState, ErrorState, LoadingState } from '../../components/ui/StateMessages'
import { TextField } from '../../components/ui/TextField'
import { RoomFormDialog } from '../../features/admin/RoomFormDialog'
import { useFilterState } from '../../features/admin/useAdminPaging'
import { useDebouncedValue } from '../../hooks/useDebouncedValue'
import { usePageTitle } from '../../hooks/usePageTitle'
import type { TranslationKey } from '../../i18n/en'
import { useI18n } from '../../i18n/useI18n'
import { apiMessageKey } from '../../lib/apiMessage'
import { formatDate, formatTime } from '../../lib/dates'
import type { AdminRoom } from '../../types/admin'
import { ROOM_TYPES } from '../../types/booking'
import type { RoomType } from '../../types/booking'

interface Filters {
  q: string
  building: string
  type: RoomType | ''
  active: string
}

const emptyFilters: Filters = { q: '', building: '', type: '', active: '' }

export default function AdminRoomsPage() {
  usePageTitle('meta.admin.rooms')
  const { t, language } = useI18n()
  const queryClient = useQueryClient()
  const { filters, page, setPage, update, reset } = useFilterState<Filters>(emptyFilters)
  const debouncedQ = useDebouncedValue(filters.q)
  const [editing, setEditing] = useState<AdminRoom | null>(null)
  const [formOpen, setFormOpen] = useState(false)
  const [toToggle, setToToggle] = useState<AdminRoom | null>(null)
  const [notice, setNotice] = useState<{ tone: 'success' | 'error'; text: string } | null>(null)

  const buildings = useQuery({ queryKey: ['admin', 'buildings'], queryFn: fetchBuildings })
  const rooms = useQuery({
    queryKey: ['admin', 'rooms', { ...filters, q: debouncedQ }, page],
    queryFn: () => fetchAdminRooms({ ...filters, q: debouncedQ, page, size: 10 }),
    placeholderData: keepPreviousData,
  })

  const toggle = useMutation({
    mutationFn: (room: AdminRoom) => setRoomActive(room.id, !room.active),
    onSuccess: async (room) => {
      setNotice({ tone: 'success', text: t(room.active ? 'admin.rooms.activated' : 'admin.rooms.deactivated') })
      await queryClient.invalidateQueries({ queryKey: ['admin'] })
      await queryClient.invalidateQueries({ queryKey: ['rooms'] })
    },
    onError: (error) => setNotice({ tone: 'error', text: t(apiMessageKey(error)) }),
    onSettled: () => setToToggle(null),
  })

  // Rule RG7: a room with upcoming bookings cannot be deactivated; list the blocking bookings.
  const blocked = toToggle !== null && toToggle.active && toToggle.upcomingBookings > 0
  const blocking = useQuery({
    queryKey: ['admin', 'rooms', toToggle?.id, 'upcoming'],
    queryFn: () => fetchUpcomingBookings(toToggle!.id),
    enabled: blocked,
  })

  const openCreate = () => {
    setEditing(null)
    setFormOpen(true)
  }

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader
        title={t('admin.rooms.title')}
        subtitle={t('admin.rooms.subtitle')}
        actions={
          <Button onClick={openCreate}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            {t('admin.rooms.new')}
          </Button>
        }
      />

      <section className="mb-6 rounded-2xl bg-white p-6 shadow-soft" aria-label={t('common.search')}>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <TextField label={t('admin.rooms.filter.search')} value={filters.q} onChange={(event) => update({ q: event.target.value })} />
          <SelectField label={t('rooms.filter.building')} value={filters.building} onChange={(event) => update({ building: event.target.value })}>
            <option value="">{t('common.all')}</option>
            {(buildings.data ?? []).map((building) => (
              <option key={building} value={building}>
                {building}
              </option>
            ))}
          </SelectField>
          <SelectField label={t('rooms.filter.type')} value={filters.type} onChange={(event) => update({ type: event.target.value as RoomType | '' })}>
            <option value="">{t('common.all')}</option>
            {ROOM_TYPES.map((type) => (
              <option key={type} value={type}>
                {t(`roomType.${type}` as TranslationKey)}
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
        {rooms.isPending && <LoadingState />}
        {rooms.isError && <ErrorState message={t(apiMessageKey(rooms.error))} onRetry={() => void rooms.refetch()} />}
        {rooms.data &&
          (rooms.data.content.length === 0 ? (
            <EmptyState message={t('admin.rooms.empty')} />
          ) : (
            <>
              <div className="overflow-x-auto rounded-2xl bg-white shadow-soft">
                <table className="w-full min-w-[820px] text-left text-sm">
                  <thead className="border-b border-slate-200 bg-navy-50 font-heading text-xs uppercase tracking-wide text-navy-800">
                    <tr>
                      <th scope="col" className="px-5 py-3">{t('admin.rooms.col.room')}</th>
                      <th scope="col" className="px-5 py-3">{t('rooms.filter.type')}</th>
                      <th scope="col" className="px-5 py-3">{t('admin.rooms.col.capacity')}</th>
                      <th scope="col" className="px-5 py-3">{t('admin.rooms.field.equipment')}</th>
                      <th scope="col" className="px-5 py-3">{t('admin.rooms.col.upcoming')}</th>
                      <th scope="col" className="px-5 py-3">{t('admin.filter.status')}</th>
                      <th scope="col" className="px-5 py-3 text-right">{t('bookings.col.actions')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {rooms.data.content.map((room) => (
                      <tr key={room.id} className="hover:bg-primary-50/40">
                        <td className="px-5 py-4">
                          <p className="font-semibold text-navy-900">{room.name}</p>
                          <p className="text-xs text-slate-500">
                            {room.building} - {t('rooms.floor')} {room.floor}
                          </p>
                        </td>
                        <td className="px-5 py-4 text-slate-700">{t(`roomType.${room.type}` as TranslationKey)}</td>
                        <td className="px-5 py-4 tabular-nums text-slate-700">{room.capacity}</td>
                        <td className="max-w-[16rem] px-5 py-4 text-xs text-slate-600">{room.equipment.map((e) => e.name).join(', ') || '-'}</td>
                        <td className="px-5 py-4 tabular-nums text-slate-700">{room.upcomingBookings}</td>
                        <td className="px-5 py-4">
                          <Badge tone={room.active ? 'success' : 'neutral'}>{t(room.active ? 'admin.status.active' : 'admin.status.inactive')}</Badge>
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex justify-end gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              aria-label={`${t('common.edit')} ${room.name}`}
                              onClick={() => {
                                setEditing(room)
                                setFormOpen(true)
                              }}
                            >
                              <Pencil className="h-4 w-4" aria-hidden="true" />
                              {t('common.edit')}
                            </Button>
                            <Button variant="ghost" size="sm" aria-label={`${t(room.active ? 'admin.rooms.deactivate' : 'admin.rooms.activate')} ${room.name}`} onClick={() => setToToggle(room)}>
                              {room.active ? <PowerOff className="h-4 w-4" aria-hidden="true" /> : <Power className="h-4 w-4" aria-hidden="true" />}
                              {t(room.active ? 'admin.rooms.deactivate' : 'admin.rooms.activate')}
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <Pagination page={rooms.data.page} totalPages={rooms.data.totalPages} onChange={setPage} />
            </>
          ))}
      </div>

      <RoomFormDialog
        open={formOpen}
        room={editing}
        onClose={() => setFormOpen(false)}
        onSaved={(_, created) => {
          setFormOpen(false)
          setNotice({ tone: 'success', text: t(created ? 'admin.rooms.created' : 'admin.rooms.updated') })
        }}
      />

      {/* Deactivation blocked by upcoming bookings (RG7): show them instead of a plain confirmation. */}
      <Modal open={blocked} title={t('admin.rooms.blocked.title')} onClose={() => setToToggle(null)}>
        <Alert tone="error">{t('admin.rooms.blocked.text')}</Alert>
        {blocking.isPending && <LoadingState />}
        {blocking.data && (
          <ul className="mt-4 max-h-64 divide-y divide-slate-100 overflow-y-auto rounded-xl border border-slate-200 text-sm">
            {blocking.data.map((booking) => (
              <li key={booking.id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
                <span className="font-medium text-navy-900">{booking.bookerName}</span>
                <span className="text-slate-600">
                  {formatDate(booking.startTime, language)} {formatTime(booking.startTime, language)} - {formatTime(booking.endTime, language)}
                </span>
              </li>
            ))}
          </ul>
        )}
        <div className="mt-6 flex justify-end">
          <Button variant="outline" onClick={() => setToToggle(null)}>
            {t('common.close')}
          </Button>
        </div>
      </Modal>

      <ConfirmDialog
        open={toToggle !== null && !blocked}
        title={toToggle?.active ? t('admin.rooms.deactivate.title') : t('admin.rooms.activate.title')}
        description={toToggle?.active ? t('admin.rooms.deactivate.text') : t('admin.rooms.activate.text')}
        confirmLabel={toToggle?.active ? t('admin.rooms.deactivate') : t('admin.rooms.activate')}
        cancelLabel={t('common.cancel')}
        busy={toggle.isPending}
        onConfirm={() => toToggle && toggle.mutate(toToggle)}
        onCancel={() => setToToggle(null)}
      />
    </div>
  )
}
