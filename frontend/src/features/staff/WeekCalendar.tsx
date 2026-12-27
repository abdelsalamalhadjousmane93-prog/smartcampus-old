import { useI18n } from '../../i18n/useI18n'
import { addDays, formatDay, formatTime, isSameLocalDay, minutesOfDay } from '../../lib/dates'
import { cn } from '../../lib/cn'
import type { ScheduleEntry } from '../../types/booking'

const START_HOUR = 8
const END_HOUR = 20
const HOUR_HEIGHT = 56

interface WeekCalendarProps {
  /** Monday of the displayed week. */
  weekStart: Date
  entries: ScheduleEntry[]
}

function blockStyle(entry: ScheduleEntry) {
  const first = START_HOUR * 60
  const last = END_HOUR * 60
  const start = Math.min(Math.max(minutesOfDay(entry.startTime), first), last)
  const end = Math.min(Math.max(minutesOfDay(entry.endTime), first), last)
  return {
    top: ((start - first) / 60) * HOUR_HEIGHT,
    height: Math.max(((end - start) / 60) * HOUR_HEIGHT - 2, 20),
  }
}

/** Week grid on large screens, day-by-day list on small screens. */
export function WeekCalendar({ weekStart, entries }: WeekCalendarProps) {
  const { t, language } = useI18n()
  const days = Array.from({ length: 7 }, (_, index) => addDays(weekStart, index))
  const hours = Array.from({ length: END_HOUR - START_HOUR + 1 }, (_, index) => START_HOUR + index)
  const todayIso = new Date().toISOString()

  const entryLabel = (entry: ScheduleEntry) =>
    `${formatTime(entry.startTime, language)} - ${formatTime(entry.endTime, language)} ${entry.purpose ?? ''} (${entry.bookerName})`

  return (
    <div>
      {/* Grid view */}
      <div className="hidden overflow-x-auto rounded-2xl bg-white shadow-soft md:block">
        <div className="min-w-[760px] pb-4">
          <div className="grid grid-cols-[3.5rem_repeat(7,1fr)] border-b border-slate-200">
            <div />
            {days.map((day) => (
              <div
                key={day.toISOString()}
                className={cn(
                  'px-2 py-3 text-center font-heading text-sm font-medium capitalize',
                  isSameLocalDay(todayIso, day) ? 'text-primary-700' : 'text-navy-900',
                )}
              >
                {formatDay(day, language)}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-[3.5rem_repeat(7,1fr)]">
            <div className="relative" style={{ height: (END_HOUR - START_HOUR) * HOUR_HEIGHT }}>
              {hours.map((hour) => (
                <span
                  key={hour}
                  className="absolute right-2 -translate-y-1/2 text-xs text-slate-500"
                  style={{ top: (hour - START_HOUR) * HOUR_HEIGHT }}
                >
                  {String(hour).padStart(2, '0')}:00
                </span>
              ))}
            </div>

            {days.map((day) => (
              <div
                key={day.toISOString()}
                className="relative border-l border-slate-100"
                style={{ height: (END_HOUR - START_HOUR) * HOUR_HEIGHT }}
              >
                {hours.map((hour) => (
                  <div
                    key={hour}
                    className="absolute inset-x-0 border-t border-slate-100"
                    style={{ top: (hour - START_HOUR) * HOUR_HEIGHT }}
                  />
                ))}
                {entries
                  .filter((entry) => isSameLocalDay(entry.startTime, day))
                  .map((entry) => {
                    const style = blockStyle(entry)
                    return (
                      <div
                        key={entry.id}
                        title={entryLabel(entry)}
                        className={cn(
                          'absolute inset-x-1 overflow-hidden rounded-lg px-2 py-1 text-xs leading-tight shadow-sm',
                          entry.mine ? 'bg-primary-600 text-white' : 'bg-navy-800 text-white',
                        )}
                        style={style}
                      >
                        <p className="font-semibold">
                          {formatTime(entry.startTime, language)} - {formatTime(entry.endTime, language)}
                        </p>
                        {entry.purpose && <p className="truncate">{entry.purpose}</p>}
                        <p className="truncate opacity-80">{entry.bookerName}</p>
                      </div>
                    )
                  })}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* List view */}
      <div className="space-y-4 md:hidden">
        {days.map((day) => {
          const dayEntries = entries.filter((entry) => isSameLocalDay(entry.startTime, day))
          return (
            <section key={day.toISOString()} className="rounded-2xl bg-white p-4 shadow-soft" aria-label={formatDay(day, language)}>
              <h3 className="font-heading text-sm font-semibold capitalize">{formatDay(day, language)}</h3>
              {dayEntries.length === 0 ? (
                <p className="mt-2 text-sm text-slate-500">-</p>
              ) : (
                <ul className="mt-3 space-y-2">
                  {dayEntries.map((entry) => (
                    <li
                      key={entry.id}
                      className={cn('rounded-lg px-3 py-2 text-sm text-white', entry.mine ? 'bg-primary-600' : 'bg-navy-800')}
                    >
                      <p className="font-semibold">
                        {formatTime(entry.startTime, language)} - {formatTime(entry.endTime, language)}
                      </p>
                      {entry.purpose && <p>{entry.purpose}</p>}
                      <p className="opacity-80">{entry.bookerName}</p>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )
        })}
      </div>

      <ul className="mt-4 flex flex-wrap gap-5 text-xs text-slate-600">
        <li className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-sm bg-primary-600" aria-hidden="true" />
          {t('schedule.legend.mine')}
        </li>
        <li className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-sm bg-navy-800" aria-hidden="true" />
          {t('schedule.legend.other')}
        </li>
      </ul>
    </div>
  )
}
