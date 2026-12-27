import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Download, XCircle } from 'lucide-react'
import { useState } from 'react'
import { cancelBookingAsAdmin, downloadBookingsCsv, fetchAdminBookings } from '../../api/adminApi'
import { Alert } from '../../components/ui/Alert'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Modal } from '../../components/ui/Modal'
import { PageHeader } from '../../components/ui/PageHeader'
import { Pagination } from '../../components/ui/Pagination'
import { SelectField } from '../../components/ui/SelectField'
import { EmptyState, ErrorState, LoadingState } from '../../components/ui/StateMessages'
import { TextAreaField } from '../../components/ui/TextAreaField'
import { TextField } from '../../components/ui/TextField'
import { useFilterState } from '../../features/admin/useAdminPaging'
import { useDebouncedValue } from '../../hooks/useDebouncedValue'
import { usePageTitle } from '../../hooks/usePageTitle'
import { useRoomOptions } from '../../hooks/useRoomOptions'
import type { TranslationKey } from '../../i18n/en'
import { useI18n } from '../../i18n/useI18n'
import { apiMessageKey } from '../../lib/apiMessage'
import { formatDate, formatTime } from '../../lib/dates'
import type { AdminBooking } from '../../types/admin'
import type { BookingStatus } from '../../types/booking'

interface Filters {
  q: string
  status: BookingStatus | ''
  roomId: string
  from: string
  to: string
}

const emptyFilters: Filters = { q: '', status: '', roomId: '', from: '', to: '' }

export default function AdminBookingsPage() {
  usePageTitle('meta.admin.bookings')
  const { t, language } = useI18n()
  const queryClient = useQueryClient()
  const rooms = useRoomOptions()
  const { filters, page, setPage, update, reset } = useFilterState<Filters>(emptyFilters)
  const debouncedQ = useDebouncedValue(filters.q)
  const [toCancel, setToCancel] = useState<AdminBooking | null>(null)
  const [reason, setReason] = useState('')
  const [notice, setNotice] = useState<{ tone: 'success' | 'error'; text: string } | null>(null)
  const [exporting, setExporting] = useState(false)

  const query = { ...filters, q: debouncedQ, roomId: Number(filters.roomId) || undefined }
  const bookings = useQuery({
    queryKey: ['admin', 'bookings', query, page],
    queryFn: () => fetchAdminBookings({ ...query, page, size: 10 }),
    placeholderData: keepPreviousData,
  })

  const cancel = useMutation({
    mutationFn: (input: { id: number; reason: string }) => cancelBookingAsAdmin(input.id, input.reason),
    onSuccess: async () => {
      setNotice({ tone: 'success', text: t('admin.bookings.cancelled') })
      setToCancel(null)
      await queryClient.invalidateQueries({ queryKey: ['admin'] })
      await queryClient.invalidateQueries({ queryKey: ['availability'] })
      await queryClient.invalidateQueries({ queryKey: ['schedule'] })
    },
    onError: (error) => {
      setToCancel(null)
      setNotice({ tone: 'error', text: t(apiMessageKey(error)) })
    },
  })

  const exportCsv = async () => {
    setExporting(true)
    try {
      await downloadBookingsCsv(query)
    } catch (error) {
      setNotice({ tone: 'error', text: t(apiMessageKey(error)) })
    } finally {
      setExporting(false)
    }
  }

  // Evaluated once per mount: the backend re-checks that the booking has not ended.
  const [now] = useState(() => Date.now())
  const canCancel = (booking: AdminBooking) => booking.status === 'CONFIRMED' && new Date(booking.endTime).getTime() > now

  return (
    <div className="mx-auto max-w-7xl">
      <PageHeader
        title={t('admin.bookings.title')}
        subtitle={t('admin.bookings.subtitle')}
        actions={
          <Button variant="outline" onClick={() => void exportCsv()} disabled={exporting}>
            <Download className="h-4 w-4" aria-hidden="true" />
            {t('admin.bookings.export')}
          </Button>
        }
      />

      <section className="mb-6 rounded-2xl bg-white p-6 shadow-soft" aria-label={t('common.search')}>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
          <TextField label={t('admin.bookings.filter.search')} value={filters.q} onChange={(event) => update({ q: event.target.value })} />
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
        {bookings.isPending && <LoadingState />}
        {bookings.isError && <ErrorState message={t(apiMessageKey(bookings.error))} onRetry={() => void bookings.refetch()} />}
        {bookings.data &&
          (bookings.data.content.length === 0 ? (
            <EmptyState message={t('bookings.empty')} />
          ) : (
            <>
              <div className="overflow-x-auto rounded-2xl bg-white shadow-soft">
                <table className="w-full min-w-[900px] text-left text-sm">
                  <thead className="border-b border-slate-200 bg-navy-50 font-heading text-xs uppercase tracking-wide text-navy-800">
                    <tr>
                      <th scope="col" className="px-5 py-3">{t('bookings.col.room')}</th>
                      <th scope="col" className="px-5 py-3">{t('admin.bookings.col.booker')}</th>
                      <th scope="col" className="px-5 py-3">{t('bookings.col.date')}</th>
                      <th scope="col" className="px-5 py-3">{t('bookings.col.time')}</th>
                      <th scope="col" className="px-5 py-3">{t('bookings.col.purpose')}</th>
                      <th scope="col" className="px-5 py-3">{t('bookings.col.status')}</th>
                      <th scope="col" className="px-5 py-3 text-right">{t('bookings.col.actions')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {bookings.data.content.map((booking) => (
                      <tr key={booking.id} className="align-top hover:bg-primary-50/40">
                        <td className="px-5 py-4">
                          <p className="font-semibold text-navy-900">{booking.roomName}</p>
                          <p className="text-xs text-slate-500">{booking.building}</p>
                        </td>
                        <td className="px-5 py-4">
                          <p className="font-medium text-navy-900">{booking.bookerName}</p>
                          <p className="text-xs text-slate-500">
                            {booking.bookerEmail} - {t(`app.role.${booking.bookerRole}` as TranslationKey)}
                          </p>
                        </td>
                        <td className="px-5 py-4 capitalize text-slate-700">{formatDate(booking.startTime, language)}</td>
                        <td className="whitespace-nowrap px-5 py-4 text-slate-700">
                          {formatTime(booking.startTime, language)} - {formatTime(booking.endTime, language)}
                        </td>
                        <td className="max-w-[14rem] px-5 py-4 text-slate-700">{booking.purpose ?? '-'}</td>
                        <td className="px-5 py-4">
                          <Badge tone={booking.status === 'CONFIRMED' ? 'success' : 'neutral'}>{t(`status.${booking.status}` as TranslationKey)}</Badge>
                          {booking.cancelReason && <p className="mt-1.5 max-w-[12rem] text-xs text-slate-500">{booking.cancelReason}</p>}
                        </td>
                        <td className="px-5 py-4 text-right">
                          {canCancel(booking) && (
                            <Button
                              variant="ghost"
                              size="sm"
                              aria-label={`${t('admin.bookings.cancel')} #${booking.id}`}
                              onClick={() => {
                                setReason('')
                                setToCancel(booking)
                              }}
                            >
                              <XCircle className="h-4 w-4" aria-hidden="true" />
                              {t('admin.bookings.cancel')}
                            </Button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <Pagination page={bookings.data.page} totalPages={bookings.data.totalPages} onChange={setPage} />
            </>
          ))}
      </div>

      <Modal open={toCancel !== null} title={t('admin.bookings.cancel.title')} onClose={() => setToCancel(null)} className="max-w-lg">
        {toCancel && (
          <form
            onSubmit={(event) => {
              event.preventDefault()
              if (reason.trim()) cancel.mutate({ id: toCancel.id, reason: reason.trim() })
            }}
            className="space-y-4"
          >
            <p className="text-sm text-slate-600">
              {toCancel.roomName} - {toCancel.bookerName} - {formatDate(toCancel.startTime, language)} {formatTime(toCancel.startTime, language)}
            </p>
            <TextAreaField
              label={t('admin.bookings.reason')}
              rows={3}
              maxLength={500}
              required
              value={reason}
              onChange={(event) => setReason(event.target.value)}
            />
            <p className="text-xs text-slate-500">{t('admin.bookings.reason.hint')}</p>
            <div className="flex justify-end gap-3">
              <Button variant="outline" onClick={() => setToCancel(null)} disabled={cancel.isPending}>
                {t('bookings.keep')}
              </Button>
              <Button type="submit" disabled={cancel.isPending || !reason.trim()} className="bg-red-700 hover:bg-red-800">
                {t('admin.bookings.cancel.confirm')}
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  )
}
