import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { CalendarArrowDown } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { cancelBooking, fetchMyBookings } from '../../api/bookingsApi'
import { downloadCalendar } from '../../api/meApi'
import { Alert } from '../../components/ui/Alert'
import { Button } from '../../components/ui/Button'
import { buttonStyles } from '../../components/ui/buttonStyles'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog'
import { PageHeader } from '../../components/ui/PageHeader'
import { Pagination } from '../../components/ui/Pagination'
import { EmptyState, ErrorState, LoadingState } from '../../components/ui/StateMessages'
import { BookingsTable } from '../../features/staff/BookingsTable'
import { useMySummary } from '../../features/student/useMySummary'
import { usePageTitle } from '../../hooks/usePageTitle'
import type { TranslationKey } from '../../i18n/en'
import { useI18n } from '../../i18n/useI18n'
import { apiMessageKey } from '../../lib/apiMessage'
import { cn } from '../../lib/cn'
import type { Booking, BookingScope } from '../../types/booking'

const TABS: Array<{ scope: BookingScope; label: TranslationKey; empty: TranslationKey }> = [
  { scope: 'UPCOMING', label: 'student.bookings.upcoming', empty: 'student.bookings.emptyUpcoming' },
  { scope: 'PAST', label: 'student.bookings.past', empty: 'student.bookings.emptyPast' },
]

/** STU-07: upcoming and past bookings, cancellation with confirmation, calendar export. */
export default function StudentBookingsPage() {
  usePageTitle('meta.student.bookings')
  const { t } = useI18n()
  const queryClient = useQueryClient()
  const summary = useMySummary()
  const [scope, setScope] = useState<BookingScope>('UPCOMING')
  const [page, setPage] = useState(0)
  const [toCancel, setToCancel] = useState<Booking | null>(null)
  const [notice, setNotice] = useState<{ tone: 'success' | 'error'; key: TranslationKey } | null>(null)

  const bookings = useQuery({
    queryKey: ['bookings', 'mine', 'student', scope, page],
    queryFn: () => fetchMyBookings({ scope, page, size: 8 }),
    placeholderData: keepPreviousData,
  })
  const cancellation = useMutation({ mutationFn: (id: number) => cancelBooking(id) })
  const exporting = useMutation({ mutationFn: downloadCalendar })

  const hours = summary.data?.rules.cancelDeadlineHours ?? 1
  const activeTab = TABS.find((tab) => tab.scope === scope) ?? TABS[0]

  const select = (next: BookingScope) => {
    setScope(next)
    setPage(0)
    setNotice(null)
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
      await queryClient.invalidateQueries({ queryKey: ['free-rooms'] })
    } catch (error) {
      setNotice({ tone: 'error', key: apiMessageKey(error) })
    } finally {
      setToCancel(null)
    }
  }

  const exportCalendar = async () => {
    try {
      await exporting.mutateAsync()
    } catch (error) {
      setNotice({ tone: 'error', key: apiMessageKey(error) })
    }
  }

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader
        title={t('student.bookings.title')}
        subtitle={t('student.bookings.subtitle').replace('{hours}', String(hours))}
        actions={
          <Button variant="outline" onClick={() => void exportCalendar()} disabled={exporting.isPending}>
            <CalendarArrowDown className="h-4 w-4" aria-hidden="true" />
            {t('student.bookings.export')}
          </Button>
        }
      />

      <div role="tablist" aria-label={t('student.bookings.title')} className="mb-6 inline-flex rounded-xl bg-navy-50 p-1">
        {TABS.map((tab) => (
          <button
            key={tab.scope}
            type="button"
            role="tab"
            id={`tab-${tab.scope}`}
            aria-selected={scope === tab.scope}
            aria-controls="bookings-panel"
            onClick={() => select(tab.scope)}
            className={cn(
              'rounded-lg px-5 py-2 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-primary-600',
              scope === tab.scope ? 'bg-white text-navy-900 shadow-soft' : 'text-navy-700 hover:text-navy-900',
            )}
          >
            {t(tab.label)}
          </button>
        ))}
      </div>

      {notice && (
        <div className="mb-6">
          <Alert tone={notice.tone}>{t(notice.key)}</Alert>
        </div>
      )}

      <div id="bookings-panel" role="tabpanel" aria-labelledby={`tab-${scope}`} aria-live="polite">
        {bookings.isPending && <LoadingState />}
        {bookings.isError && <ErrorState message={t(apiMessageKey(bookings.error))} onRetry={() => void bookings.refetch()} />}
        {bookings.data &&
          (bookings.data.content.length === 0 ? (
            <div className="space-y-4">
              <EmptyState message={t(activeTab.empty)} />
              {scope === 'UPCOMING' && (
                <div className="text-center">
                  <Link to="/app/student/rooms" className={buttonStyles('primary')}>
                    {t('student.bookings.find')}
                  </Link>
                </div>
              )}
            </div>
          ) : (
            <>
              <BookingsTable bookings={bookings.data.content} onCancel={setToCancel} cancelDeadlineMinutes={hours * 60} />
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
