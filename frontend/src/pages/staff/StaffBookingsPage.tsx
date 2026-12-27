import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { cancelBooking, fetchMyBookings } from '../../api/bookingsApi'
import { Alert } from '../../components/ui/Alert'
import { Button } from '../../components/ui/Button'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog'
import { PageHeader } from '../../components/ui/PageHeader'
import { Pagination } from '../../components/ui/Pagination'
import { SelectField } from '../../components/ui/SelectField'
import { EmptyState, ErrorState, LoadingState } from '../../components/ui/StateMessages'
import { TextField } from '../../components/ui/TextField'
import { BookingsTable } from '../../features/staff/BookingsTable'
import { useRoomOptions } from '../../hooks/useRoomOptions'
import { usePageTitle } from '../../hooks/usePageTitle'
import type { TranslationKey } from '../../i18n/en'
import { useI18n } from '../../i18n/useI18n'
import { apiMessageKey } from '../../lib/apiMessage'
import type { Booking, BookingStatus } from '../../types/booking'

interface Filters {
  status: BookingStatus | ''
  roomId: string
  from: string
  to: string
}

const emptyFilters: Filters = { status: '', roomId: '', from: '', to: '' }

export default function StaffBookingsPage() {
  usePageTitle('meta.staff.bookings')
  const { t } = useI18n()
  const queryClient = useQueryClient()
  const rooms = useRoomOptions()
  const [filters, setFilters] = useState<Filters>(emptyFilters)
  const [page, setPage] = useState(0)
  const [toCancel, setToCancel] = useState<Booking | null>(null)
  const [notice, setNotice] = useState<{ tone: 'success' | 'error'; key: TranslationKey } | null>(null)

  const bookings = useQuery({
    queryKey: ['bookings', 'mine', filters, page],
    queryFn: () =>
      fetchMyBookings({
        status: filters.status || undefined,
        roomId: Number(filters.roomId) || undefined,
        from: filters.from || undefined,
        to: filters.to || undefined,
        page,
        size: 10,
      }),
    placeholderData: keepPreviousData,
  })

  const cancellation = useMutation({ mutationFn: (id: number) => cancelBooking(id) })

  const update = (patch: Partial<Filters>) => {
    setFilters((current) => ({ ...current, ...patch }))
    setPage(0)
  }

  const confirmCancel = async () => {
    if (!toCancel) {
      return
    }
    try {
      await cancellation.mutateAsync(toCancel.id)
      setNotice({ tone: 'success', key: 'bookings.cancelled' })
      await queryClient.invalidateQueries({ queryKey: ['bookings'] })
      await queryClient.invalidateQueries({ queryKey: ['availability'] })
      await queryClient.invalidateQueries({ queryKey: ['schedule'] })
    } catch (error) {
      setNotice({ tone: 'error', key: apiMessageKey(error) })
    } finally {
      setToCancel(null)
    }
  }

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader title={t('bookings.title')} subtitle={t('bookings.subtitle')} />

      <section className="mb-6 rounded-2xl bg-white p-6 shadow-soft" aria-label={t('common.search')}>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <SelectField label={t('bookings.filter.status')} value={filters.status} onChange={(event) => update({ status: event.target.value as BookingStatus | '' })}>
            <option value="">{t('common.all')}</option>
            <option value="CONFIRMED">{t('status.CONFIRMED')}</option>
            <option value="CANCELLED">{t('status.CANCELLED')}</option>
          </SelectField>
          <SelectField label={t('bookings.filter.room')} value={filters.roomId} onChange={(event) => update({ roomId: event.target.value })}>
            <option value="">{t('common.all')}</option>
            {(rooms.data ?? []).map((room) => (
              <option key={room.id} value={room.id}>
                {room.name}
              </option>
            ))}
          </SelectField>
          <TextField label={t('bookings.filter.from')} type="date" value={filters.from} onChange={(event) => update({ from: event.target.value })} />
          <TextField label={t('bookings.filter.to')} type="date" value={filters.to} onChange={(event) => update({ to: event.target.value })} />
        </div>
        <div className="mt-4">
          <Button variant="ghost" size="sm" onClick={() => update(emptyFilters)}>
            {t('common.reset')}
          </Button>
        </div>
      </section>

      {notice && (
        <div className="mb-6">
          <Alert tone={notice.tone}>{t(notice.key)}</Alert>
        </div>
      )}

      <div aria-live="polite">
        {bookings.isPending && <LoadingState />}
        {bookings.isError && <ErrorState message={t(apiMessageKey(bookings.error))} onRetry={() => void bookings.refetch()} />}
        {bookings.data &&
          (bookings.data.content.length === 0 ? (
            <EmptyState message={t('bookings.empty')} />
          ) : (
            <>
              <BookingsTable bookings={bookings.data.content} onCancel={setToCancel} />
              <Pagination page={bookings.data.page} totalPages={bookings.data.totalPages} onChange={setPage} />
            </>
          ))}
      </div>

      <ConfirmDialog
        open={toCancel !== null}
        title={t('bookings.cancelTitle')}
        description={t('bookings.cancelText')}
        confirmLabel={t('bookings.cancelConfirm')}
        cancelLabel={t('bookings.keep')}
        busy={cancellation.isPending}
        onConfirm={() => void confirmCancel()}
        onCancel={() => setToCancel(null)}
      />
    </div>
  )
}
