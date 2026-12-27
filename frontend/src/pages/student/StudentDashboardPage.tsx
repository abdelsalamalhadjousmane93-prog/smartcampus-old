import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ArrowRight, CalendarCheck, CalendarClock, Clock, DoorOpen, Hourglass, ListChecks, XCircle } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { cancelBooking } from '../../api/bookingsApi'
import { fetchFreeRooms } from '../../api/meApi'
import { Alert } from '../../components/ui/Alert'
import { Button } from '../../components/ui/Button'
import { buttonStyles } from '../../components/ui/buttonStyles'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog'
import { EmptyState, ErrorState, LoadingState } from '../../components/ui/StateMessages'
import { useAuth } from '../../context/useAuth'
import { KpiCard } from '../../features/admin/KpiCard'
import { QuotaMeter } from '../../features/student/QuotaMeter'
import { RulesCard } from '../../features/student/RulesCard'
import { suggestSlot } from '../../features/student/slots'
import { useMySummary } from '../../features/student/useMySummary'
import { usePageTitle } from '../../hooks/usePageTitle'
import type { TranslationKey } from '../../i18n/en'
import { useI18n } from '../../i18n/useI18n'
import { apiMessageKey } from '../../lib/apiMessage'
import { formatDate, formatTime } from '../../lib/dates'
import { formatDuration, formatHours, formatNumber } from '../../lib/format'
import type { Booking } from '../../types/booking'
import type { FreeRoom } from '../../types/me'

/** STU-08: student home with quota, next bookings and the rooms that are free right now. */
export default function StudentDashboardPage() {
  usePageTitle('meta.dashboard')
  const { t, language } = useI18n()
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const summary = useMySummary()
  const [toCancel, setToCancel] = useState<Booking | null>(null)
  const [notice, setNotice] = useState<{ tone: 'success' | 'error'; key: TranslationKey } | null>(null)
  const cancellation = useMutation({ mutationFn: (id: number) => cancelBooking(id) })
  const [now] = useState(() => Date.now())

  const confirmCancel = async () => {
    if (!toCancel) {
      return
    }
    try {
      await cancellation.mutateAsync(toCancel.id)
      setNotice({ tone: 'success', key: 'bookings.cancelled' })
      await queryClient.invalidateQueries({ queryKey: ['bookings'] })
      await queryClient.invalidateQueries({ queryKey: ['free-rooms'] })
    } catch (error) {
      setNotice({ tone: 'error', key: apiMessageKey(error) })
    } finally {
      setToCancel(null)
    }
  }

  const data = summary.data
  const deadlineMs = (data?.rules.cancelDeadlineHours ?? 1) * 3_600_000

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold">
            {t('app.welcome')}, {user?.firstName}
          </h1>
          <div className="mt-3 h-1 w-14 rounded-full bg-gold-400" aria-hidden="true" />
          <p className="mt-4 max-w-2xl text-slate-600">{t('student.home.subtitle')}</p>
        </div>
        <Link to="/app/student/rooms" className={buttonStyles('primary', 'lg')}>
          <DoorOpen className="h-5 w-5" aria-hidden="true" />
          {t('student.home.find')}
        </Link>
      </header>

      {notice && <Alert tone={notice.tone}>{t(notice.key)}</Alert>}
      {summary.isPending && <LoadingState />}
      {summary.isError && <ErrorState message={t(apiMessageKey(summary.error))} onRetry={() => void summary.refetch()} />}

      {data && (
        <>
          <section aria-label={t('student.home.kpis')} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl bg-white p-5 shadow-soft sm:col-span-2">
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{t('student.quota.title')}</p>
              {data.maxActiveBookings != null ? (
                <>
                  <p className="mt-1 font-heading text-2xl font-semibold text-navy-900">
                    {data.upcomingBookings} / {data.maxActiveBookings}
                  </p>
                  <div className="mt-3">
                    <QuotaMeter used={data.upcomingBookings} max={data.maxActiveBookings} label={t('student.quota.title')} />
                  </div>
                  <p className="mt-3 text-sm text-slate-600">
                    {data.remainingBookings === 0
                      ? t('student.quota.full')
                      : t('student.quota.left').replace('{n}', String(data.remainingBookings ?? 0))}
                  </p>
                </>
              ) : (
                <p className="mt-1 font-heading text-2xl font-semibold text-navy-900">{data.upcomingBookings}</p>
              )}
            </div>
            <KpiCard icon={CalendarCheck} label={t('student.kpi.month')} value={formatNumber(data.bookingsThisMonth, language)} />
            <KpiCard icon={Hourglass} label={t('student.kpi.hours')} value={formatHours(data.hoursThisMonth, language)} tone="navy" />
          </section>

          <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
            <section className="rounded-2xl bg-white p-6 shadow-soft" aria-labelledby="next-title">
              <div className="flex items-center justify-between gap-3">
                <h2 id="next-title" className="text-lg font-semibold">
                  {t('student.home.next')}
                </h2>
                <Link to="/app/student/bookings" className="inline-flex items-center gap-1 text-sm font-medium text-primary-700 hover:underline">
                  <ListChecks className="h-4 w-4" aria-hidden="true" />
                  {t('student.home.all')}
                </Link>
              </div>
              {data.nextBookings.length === 0 ? (
                <div className="mt-4">
                  <EmptyState message={t('student.bookings.emptyUpcoming')} />
                </div>
              ) : (
                <ul className="mt-4 divide-y divide-slate-100">
                  {data.nextBookings.map((booking) => {
                    const cancellable = new Date(booking.startTime).getTime() - deadlineMs > now
                    return (
                      <li key={booking.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                        <div className="min-w-0">
                          <p className="font-semibold text-navy-900">{booking.roomName}</p>
                          <p className="text-sm capitalize text-slate-600">
                            {formatDate(booking.startTime, language)}, {formatTime(booking.startTime, language)} -{' '}
                            {formatTime(booking.endTime, language)}
                          </p>
                          {booking.purpose && <p className="text-xs text-slate-500">{booking.purpose}</p>}
                        </div>
                        {cancellable && (
                          <Button variant="ghost" size="sm" className="text-red-700 hover:bg-red-50" onClick={() => setToCancel(booking)}>
                            <XCircle className="h-4 w-4" aria-hidden="true" />
                            {t('bookings.cancel')}
                          </Button>
                        )}
                      </li>
                    )
                  })}
                </ul>
              )}
            </section>
            <RulesCard rules={data.rules} />
          </div>
        </>
      )}

      <FreeNow maxMinutes={data?.rules.maxDurationMinutes ?? 120} minMinutes={data?.rules.minDurationMinutes ?? 30} />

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

function FreeNow({ minMinutes, maxMinutes }: { minMinutes: number; maxMinutes: number }) {
  const { t, language } = useI18n()
  const free = useQuery({ queryKey: ['free-rooms'], queryFn: fetchFreeRooms, refetchInterval: 60_000 })

  return (
    <section aria-labelledby="free-title">
      <div className="mb-4 flex items-center gap-3">
        <span className="grid h-9 w-9 place-items-center rounded-xl bg-primary-50 text-primary-700">
          <Clock className="h-5 w-5" aria-hidden="true" />
        </span>
        <h2 id="free-title" className="text-xl font-semibold">
          {t('student.free.title')}
        </h2>
      </div>
      {free.isPending && <LoadingState />}
      {free.isError && <ErrorState message={t(apiMessageKey(free.error))} onRetry={() => void free.refetch()} />}
      {free.data && !free.data.campusOpen && <EmptyState message={t('student.free.closed')} />}
      {free.data && free.data.campusOpen && free.data.rooms.length === 0 && <EmptyState message={t('student.free.none')} />}
      {free.data && free.data.campusOpen && free.data.rooms.length > 0 && (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {free.data.rooms.slice(0, 6).map((entry) => (
            <FreeRoomCard key={entry.room.id} entry={entry} language={language} minMinutes={minMinutes} maxMinutes={maxMinutes} />
          ))}
        </ul>
      )}
    </section>
  )
}

function FreeRoomCard({ entry, language, minMinutes, maxMinutes }: { entry: FreeRoom; language: string; minMinutes: number; maxMinutes: number }) {
  const { t } = useI18n()
  const [now] = useState(() => new Date())
  const slot = suggestSlot(now, new Date(entry.freeUntil), minMinutes, maxMinutes)
  const to = slot
    ? `/app/student/rooms/${entry.room.id}?date=${slot.date}&start=${slot.start}&end=${slot.end}`
    : `/app/student/rooms/${entry.room.id}`
  return (
    <li className="flex flex-col rounded-2xl bg-white p-5 shadow-soft">
      <p className="font-semibold text-navy-900">{entry.room.name}</p>
      <p className="text-sm text-slate-600">
        {entry.room.building} - {entry.room.capacity} {t('rooms.seats')}
      </p>
      <p className="mt-3 flex items-center gap-2 text-sm font-medium text-primary-700">
        <CalendarClock className="h-4 w-4" aria-hidden="true" />
        {t('student.free.until').replace('{time}', formatTime(entry.freeUntil, language))} ({formatDuration(entry.freeMinutes)})
      </p>
      <Link to={to} className={buttonStyles('outline', 'sm', 'mt-4 w-full')}>
        {t('student.free.book')}
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </Link>
    </li>
  )
}
