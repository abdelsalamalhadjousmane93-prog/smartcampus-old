import { useQuery } from '@tanstack/react-query'
import { fetchAvailability } from '../../api/roomsApi'
import { ErrorState, LoadingState } from '../../components/ui/StateMessages'
import { useI18n } from '../../i18n/useI18n'
import { apiMessageKey } from '../../lib/apiMessage'
import { formatDate, formatTime, minutesOfDay } from '../../lib/dates'

interface AvailabilityPanelProps {
  roomId: string
  /** yyyy-MM-dd */
  date: string
  /** HH:mm of the slot being entered in the form, shown on the timeline. */
  startTime: string
  endTime: string
}

const toMinutes = (value: string) => {
  const [hours, minutes] = value.split(':').map(Number)
  return hours * 60 + minutes
}

export function AvailabilityPanel({ roomId, date, startTime, endTime }: AvailabilityPanelProps) {
  const { t, language } = useI18n()
  const enabled = Boolean(roomId) && Boolean(date)
  const query = useQuery({
    queryKey: ['availability', roomId, date],
    queryFn: () => fetchAvailability(Number(roomId), date),
    enabled,
  })

  if (!enabled) {
    return <p className="text-sm text-slate-600">{t('book.availability.selectRoom')}</p>
  }
  if (query.isPending) {
    return <LoadingState />
  }
  if (query.isError) {
    return <ErrorState message={t(apiMessageKey(query.error))} onRetry={() => void query.refetch()} />
  }

  const { opensAt, closesAt, busy } = query.data
  const open = toMinutes(opensAt)
  const close = toMinutes(closesAt)
  const span = close - open
  const place = (startMinutes: number, endMinutes: number) => {
    const from = Math.max(startMinutes, open)
    const to = Math.min(endMinutes, close)
    return { left: `${((from - open) / span) * 100}%`, width: `${(Math.max(to - from, 0) / span) * 100}%` }
  }
  const selection = startTime && endTime && toMinutes(endTime) > toMinutes(startTime) ? place(toMinutes(startTime), toMinutes(endTime)) : null

  return (
    <div>
      <h3 className="text-base font-semibold">
        {t('book.availability.title')} {formatDate(`${date}T12:00:00`, language)}
      </h3>
      <p className="mt-1 text-sm text-slate-600">
        {t('book.availability.hours')} : {opensAt} - {closesAt}
      </p>

      <div className="relative mt-5 h-10 overflow-hidden rounded-lg bg-primary-100" role="img" aria-label={t('book.availability.busy')}>
        {busy.map((slot) => (
          <div
            key={`${slot.startTime}-${slot.endTime}`}
            className="absolute inset-y-0 bg-navy-700"
            style={place(minutesOfDay(slot.startTime), minutesOfDay(slot.endTime))}
          />
        ))}
        {selection && <div className="absolute inset-y-1 rounded-md border-2 border-gold-500 bg-gold-400/60" style={selection} />}
      </div>
      <div className="mt-1 flex justify-between text-xs text-slate-500" aria-hidden="true">
        <span>{opensAt}</span>
        <span>{closesAt}</span>
      </div>

      <ul className="mt-4 flex flex-wrap gap-4 text-xs text-slate-600" aria-hidden="true">
        <li className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-sm bg-primary-100 ring-1 ring-primary-300" />
          {t('book.availability.legendFree')}
        </li>
        <li className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-sm bg-navy-700" />
          {t('book.availability.busy')}
        </li>
        <li className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-sm bg-gold-400" />
          {t('book.availability.selected')}
        </li>
      </ul>

      {busy.length === 0 ? (
        <p className="mt-4 text-sm font-medium text-primary-700">{t('book.availability.free')}</p>
      ) : (
        <div className="mt-4">
          <p className="text-sm font-medium text-navy-800">{t('book.availability.busy')}</p>
          <ul className="mt-2 space-y-1 text-sm text-slate-600">
            {busy.map((slot) => (
              <li key={`${slot.startTime}-${slot.endTime}`}>
                {formatTime(slot.startTime, language)} - {formatTime(slot.endTime, language)}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
