import { Repeat, XCircle } from 'lucide-react'
import { useState } from 'react'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { useI18n } from '../../i18n/useI18n'
import type { TranslationKey } from '../../i18n/en'
import { formatDate, formatTime } from '../../lib/dates'
import type { Booking } from '../../types/booking'

interface BookingsTableProps {
  bookings: Booking[]
  onCancel: (booking: Booking) => void
  /** Minutes before the start after which a booking can no longer be cancelled (0 = until it starts). */
  cancelDeadlineMinutes?: number
}

export function BookingsTable({ bookings, onCancel, cancelDeadlineMinutes = 0 }: BookingsTableProps) {
  const { t, language } = useI18n()
  // Evaluated once per mount: the backend re-checks the cancellation deadline anyway.
  const [now] = useState(() => Date.now())

  return (
    <>
      <div className="hidden overflow-x-auto rounded-2xl bg-white shadow-soft md:block">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="border-b border-slate-200 bg-navy-50 font-heading text-xs uppercase tracking-wide text-navy-800">
            <tr>
              <th scope="col" className="px-5 py-3">{t('bookings.col.room')}</th>
              <th scope="col" className="px-5 py-3">{t('bookings.col.date')}</th>
              <th scope="col" className="px-5 py-3">{t('bookings.col.time')}</th>
              <th scope="col" className="px-5 py-3">{t('bookings.col.purpose')}</th>
              <th scope="col" className="px-5 py-3">{t('bookings.col.status')}</th>
              <th scope="col" className="px-5 py-3 text-right">{t('bookings.col.actions')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {bookings.map((booking) => {
              const cancellable = booking.status === 'CONFIRMED' && new Date(booking.startTime).getTime() - cancelDeadlineMinutes * 60_000 > now
              return (
                <tr key={booking.id} className="hover:bg-primary-50/40">
                  <td className="px-5 py-4">
                    <p className="font-semibold text-navy-900">{booking.roomName}</p>
                    <p className="text-xs text-slate-500">{booking.building}</p>
                  </td>
                  <td className="px-5 py-4 capitalize text-slate-700">{formatDate(booking.startTime, language)}</td>
                  <td className="whitespace-nowrap px-5 py-4 text-slate-700">
                    {formatTime(booking.startTime, language)} - {formatTime(booking.endTime, language)}
                  </td>
                  <td className="px-5 py-4 text-slate-700">
                    <span>{booking.purpose ?? '-'}</span>
                    {booking.seriesId && (
                      <span className="ml-2 inline-flex items-center gap-1 text-xs text-primary-700" title={t('bookings.series')}>
                        <Repeat className="h-3.5 w-3.5" aria-hidden="true" />
                        <span className="sr-only">{t('bookings.series')}</span>
                      </span>
                    )}
                  </td>
                  <td className="px-5 py-4">
                    <Badge tone={booking.status === 'CONFIRMED' ? 'success' : 'neutral'}>
                      {t(`status.${booking.status}` as TranslationKey)}
                    </Badge>
                  </td>
                  <td className="px-5 py-4 text-right">
                    {cancellable && (
                      <Button variant="ghost" size="sm" onClick={() => onCancel(booking)} className="text-red-700 hover:bg-red-50">
                        <XCircle className="h-4 w-4" aria-hidden="true" />
                        {t('bookings.cancel')}
                      </Button>
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      <ul className="space-y-3 md:hidden">
        {bookings.map((booking) => {
          const cancellable = booking.status === 'CONFIRMED' && new Date(booking.startTime).getTime() - cancelDeadlineMinutes * 60_000 > now
          return (
            <li key={booking.id} className="rounded-2xl bg-white p-5 shadow-soft">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-semibold text-navy-900">{booking.roomName}</p>
                  <p className="text-xs text-slate-500">{booking.building}</p>
                </div>
                <Badge tone={booking.status === 'CONFIRMED' ? 'success' : 'neutral'}>{t(`status.${booking.status}` as TranslationKey)}</Badge>
              </div>
              <p className="mt-3 text-sm capitalize text-slate-700">{formatDate(booking.startTime, language)}</p>
              <p className="text-sm text-slate-700">
                {formatTime(booking.startTime, language)} - {formatTime(booking.endTime, language)}
              </p>
              {booking.purpose && <p className="mt-2 text-sm font-medium text-navy-800">{booking.purpose}</p>}
              {cancellable && (
                <Button variant="ghost" size="sm" onClick={() => onCancel(booking)} className="mt-3 text-red-700 hover:bg-red-50">
                  <XCircle className="h-4 w-4" aria-hidden="true" />
                  {t('bookings.cancel')}
                </Button>
              )}
            </li>
          )
        })}
      </ul>
    </>
  )
}
