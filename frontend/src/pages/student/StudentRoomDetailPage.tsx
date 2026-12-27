import { useQuery } from '@tanstack/react-query'
import { ArrowLeft, Building2, Layers, Users } from 'lucide-react'
import { useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { fetchRoom } from '../../api/roomsApi'
import { Alert } from '../../components/ui/Alert'
import { Badge } from '../../components/ui/Badge'
import { buttonStyles } from '../../components/ui/buttonStyles'
import { ErrorState, LoadingState } from '../../components/ui/StateMessages'
import { TextField } from '../../components/ui/TextField'
import { AvailabilityPanel } from '../../features/staff/AvailabilityPanel'
import { BookingForm } from '../../features/staff/BookingForm'
import type { BookingFormRules } from '../../features/staff/bookingFormRules'
import { isBookable } from '../../features/student/slots'
import { QuotaMeter } from '../../features/student/QuotaMeter'
import { RulesCard } from '../../features/student/RulesCard'
import { useMySummary } from '../../features/student/useMySummary'
import { usePageTitle } from '../../hooks/usePageTitle'
import type { TranslationKey } from '../../i18n/en'
import { useI18n } from '../../i18n/useI18n'
import { apiMessageKey } from '../../lib/apiMessage'
import { addDays, toDateInput } from '../../lib/dates'
import type { Room } from '../../types/booking'
import type { MySummary } from '../../types/me'

const TIME = /^\d{2}:\d{2}$/
const DATE = /^\d{4}-\d{2}-\d{2}$/

/** STU-06: room details, availability of the chosen day and booking form. */
export default function StudentRoomDetailPage() {
  usePageTitle('meta.student.room')
  const { t } = useI18n()
  const { id } = useParams()
  const roomId = Number(id)
  const room = useQuery({ queryKey: ['rooms', roomId], queryFn: () => fetchRoom(roomId), enabled: Number.isFinite(roomId) })
  const summary = useMySummary()

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <Link to="/app/student/rooms" className="inline-flex items-center gap-2 text-sm font-medium text-primary-700 hover:underline">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        {t('student.room.back')}
      </Link>

      {room.isPending && <LoadingState />}
      {room.isError && <ErrorState message={t(apiMessageKey(room.error))} onRetry={() => void room.refetch()} />}
      {room.data && <RoomContent room={room.data} summary={summary.data} />}
    </div>
  )
}

function RoomContent({ room, summary }: { room: Room; summary: MySummary | undefined }) {
  const { t } = useI18n()
  const [params] = useSearchParams()
  const bookable = isBookable(room.type, summary?.rules.allowedTypes)
  const quotaReached = summary?.remainingBookings === 0

  const requestedDate = params.get('date')
  const start = params.get('start')
  const end = params.get('end')
  const initialDate = requestedDate && DATE.test(requestedDate) ? requestedDate : undefined
  const initialTimes = start && end && TIME.test(start) && TIME.test(end) ? { start, end } : undefined

  const rules: BookingFormRules | undefined = summary && {
    minMinutes: summary.rules.minDurationMinutes,
    maxMinutes: summary.rules.maxDurationMinutes,
    purposeRequired: false,
    allowRecurring: false,
  }

  return (
    <>
      <section className="rounded-2xl bg-white p-6 shadow-soft sm:p-8" aria-labelledby="room-title">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 id="room-title" className="text-3xl font-semibold">
              {room.name}
            </h1>
            <div className="mt-3 h-1 w-14 rounded-full bg-gold-400" aria-hidden="true" />
          </div>
          <Badge tone="info">{t(`roomType.${room.type}` as TranslationKey)}</Badge>
        </div>
        {room.description && <p className="mt-4 max-w-2xl text-slate-600">{room.description}</p>}
        <dl className="mt-5 flex flex-wrap gap-x-8 gap-y-3 text-sm text-slate-700">
          <div className="flex items-center gap-2">
            <dt className="sr-only">{t('rooms.filter.building')}</dt>
            <Building2 className="h-4 w-4 text-primary-700" aria-hidden="true" />
            <dd>{room.building}</dd>
          </div>
          <div className="flex items-center gap-2">
            <dt className="sr-only">{t('rooms.floor')}</dt>
            <Layers className="h-4 w-4 text-primary-700" aria-hidden="true" />
            <dd>
              {t('rooms.floor')} {room.floor}
            </dd>
          </div>
          <div className="flex items-center gap-2">
            <dt className="sr-only">{t('rooms.filter.capacity')}</dt>
            <Users className="h-4 w-4 text-primary-700" aria-hidden="true" />
            <dd>
              {room.capacity} {t('rooms.seats')}
            </dd>
          </div>
        </dl>
        {room.equipment.length > 0 && (
          <ul className="mt-4 flex flex-wrap gap-2" aria-label={t('rooms.filter.equipment')}>
            {room.equipment.map((item) => (
              <li key={item} className="rounded-md bg-navy-50 px-2 py-1 text-xs font-medium text-navy-700">
                {item}
              </li>
            ))}
          </ul>
        )}
      </section>

      {!room.active && <Alert tone="error">{t('error.ROOM_INACTIVE')}</Alert>}

      {room.active && !bookable && <ReadOnlyAvailability roomId={room.id} />}

      {room.active && bookable && (
        <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
          <div className="min-w-0 space-y-6">
            {quotaReached && summary?.maxActiveBookings != null && (
              <Alert tone="info">{t('student.room.quota').replace('{max}', String(summary.maxActiveBookings))}</Alert>
            )}
            {rules && (
              <BookingForm
                rooms={[room]}
                initialRoomId={room.id}
                lockRoom
                rules={rules}
                initialDate={initialDate}
                initialTimes={initialTimes}
                bookingsPath="/app/student/bookings"
              />
            )}
            {!rules && <LoadingState />}
          </div>
          <aside className="space-y-6">
            {summary?.maxActiveBookings != null && (
              <section className="rounded-2xl bg-white p-6 shadow-soft" aria-labelledby="quota-title">
                <h2 id="quota-title" className="text-lg font-semibold">
                  {t('student.quota.title')}
                </h2>
                <p className="mt-2 text-sm text-slate-600">
                  {summary.upcomingBookings} / {summary.maxActiveBookings} {t('student.quota.used')}
                </p>
                <div className="mt-3">
                  <QuotaMeter used={summary.upcomingBookings} max={summary.maxActiveBookings} label={t('student.quota.title')} />
                </div>
              </section>
            )}
            {summary && <RulesCard rules={summary.rules} />}
          </aside>
        </div>
      )}
    </>
  )
}

/** Availability of a room the student cannot book, so the catalogue stays useful for planning. */
function ReadOnlyAvailability({ roomId }: { roomId: number }) {
  const { t } = useI18n()
  const [date, setDate] = useState(() => toDateInput(addDays(new Date(), 1)))
  return (
    <div className="space-y-6">
      <Alert tone="info">{t('student.room.restricted')}</Alert>
      <div className="grid gap-6 rounded-2xl bg-white p-6 shadow-soft sm:p-8 lg:grid-cols-[16rem_1fr]">
        <TextField label={t('book.date')} type="date" value={date} min={toDateInput(new Date())} onChange={(event) => setDate(event.target.value)} />
        <AvailabilityPanel roomId={String(roomId)} date={date} startTime="" endTime="" />
      </div>
      <Link to="/app/student/rooms" className={buttonStyles('outline')}>
        {t('student.room.back')}
      </Link>
    </div>
  )
}
