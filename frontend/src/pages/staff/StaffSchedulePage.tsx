import { useQuery } from '@tanstack/react-query'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useState } from 'react'
import { fetchSchedule } from '../../api/roomsApi'
import { Button } from '../../components/ui/Button'
import { PageHeader } from '../../components/ui/PageHeader'
import { SelectField } from '../../components/ui/SelectField'
import { ErrorState, LoadingState } from '../../components/ui/StateMessages'
import { WeekCalendar } from '../../features/staff/WeekCalendar'
import { useRoomOptions } from '../../hooks/useRoomOptions'
import { usePageTitle } from '../../hooks/usePageTitle'
import { useI18n } from '../../i18n/useI18n'
import { apiMessageKey } from '../../lib/apiMessage'
import { addDays, formatDate, startOfWeek, toDateInput } from '../../lib/dates'

export default function StaffSchedulePage() {
  usePageTitle('meta.staff.schedule')
  const { t, language } = useI18n()
  const rooms = useRoomOptions()
  const [roomId, setRoomId] = useState('')
  const [weekStart, setWeekStart] = useState(() => startOfWeek(new Date()))

  const weekParam = toDateInput(weekStart)
  const schedule = useQuery({
    queryKey: ['schedule', roomId, weekParam],
    queryFn: () => fetchSchedule(Number(roomId), weekParam),
    enabled: Boolean(roomId),
  })

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader title={t('schedule.title')} subtitle={t('schedule.subtitle')} />

      <div className="mb-6 flex flex-wrap items-end gap-4 rounded-2xl bg-white p-5 shadow-soft">
        <div className="min-w-[14rem] flex-1">
          <SelectField label={t('schedule.room')} value={roomId} onChange={(event) => setRoomId(event.target.value)}>
            <option value="">{t('book.roomPlaceholder')}</option>
            {(rooms.data ?? []).map((room) => (
              <option key={room.id} value={room.id}>
                {room.name} - {room.building}
              </option>
            ))}
          </SelectField>
        </div>

        <div className="flex flex-wrap items-center gap-2" role="group" aria-label={t('schedule.week')}>
          <Button variant="outline" size="sm" aria-label={t('schedule.previousWeek')} onClick={() => setWeekStart((current) => addDays(current, -7))}>
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </Button>
          <span className="min-w-[11rem] text-center text-sm font-medium text-navy-900">
            {t('schedule.week')} {formatDate(weekStart.toISOString(), language)}
          </span>
          <Button variant="outline" size="sm" aria-label={t('schedule.nextWeek')} onClick={() => setWeekStart((current) => addDays(current, 7))}>
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </Button>
          <Button variant="ghost" size="sm" onClick={() => setWeekStart(startOfWeek(new Date()))}>
            {t('common.today')}
          </Button>
        </div>
      </div>

      {!roomId && <p className="text-sm text-slate-600">{t('schedule.selectRoom')}</p>}
      {roomId && schedule.isPending && <LoadingState />}
      {roomId && schedule.isError && <ErrorState message={t(apiMessageKey(schedule.error))} onRetry={() => void schedule.refetch()} />}
      {roomId && schedule.data && (
        <>
          {schedule.data.length === 0 && <p className="mb-4 text-sm font-medium text-primary-700">{t('schedule.empty')}</p>}
          <WeekCalendar weekStart={weekStart} entries={schedule.data} />
        </>
      )}
    </div>
  )
}
