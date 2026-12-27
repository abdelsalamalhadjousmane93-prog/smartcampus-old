import { useQuery } from '@tanstack/react-query'
import { CalendarCheck, Clock, Gauge, XCircle } from 'lucide-react'
import { useState } from 'react'
import { fetchOccupancy } from '../../api/adminApi'
import { Button } from '../../components/ui/Button'
import { PageHeader } from '../../components/ui/PageHeader'
import { ErrorState, LoadingState } from '../../components/ui/StateMessages'
import { TextField } from '../../components/ui/TextField'
import { BarList } from '../../features/admin/charts/BarList'
import { ChartCard } from '../../features/admin/charts/ChartCard'
import { ColumnChart } from '../../features/admin/charts/ColumnChart'
import { Heatmap } from '../../features/admin/charts/Heatmap'
import { TrendChart } from '../../features/admin/charts/TrendChart'
import { KpiCard } from '../../features/admin/KpiCard'
import { useWeekdayLabels } from '../../features/admin/useWeekdayLabels'
import { usePageTitle } from '../../hooks/usePageTitle'
import type { TranslationKey } from '../../i18n/en'
import { useI18n } from '../../i18n/useI18n'
import { apiMessageKey } from '../../lib/apiMessage'
import { addDays, toDateInput } from '../../lib/dates'
import { formatHours, formatNumber, formatPercent, formatShortDate } from '../../lib/format'
import { cn } from '../../lib/cn'

const PRESETS = [7, 30, 90] as const

export default function AdminOccupancyPage() {
  usePageTitle('meta.admin.occupancy')
  const { t, language } = useI18n()
  const weekdays = useWeekdayLabels()
  const [range, setRange] = useState(() => {
    const today = new Date()
    return { from: toDateInput(addDays(today, -29)), to: toDateInput(today) }
  })
  const [draft, setDraft] = useState(range)
  const valid = draft.from !== '' && draft.to !== '' && draft.from <= draft.to

  const stats = useQuery({ queryKey: ['admin', 'occupancy', range], queryFn: () => fetchOccupancy(range.from, range.to) })
  const data = stats.data

  const preset = (days: number) => {
    const today = new Date()
    const next = { from: toDateInput(addDays(today, -(days - 1))), to: toDateInput(today) }
    setDraft(next)
    setRange(next)
  }
  const activePreset = PRESETS.find((days) => range.to === toDateInput(new Date()) && range.from === toDateInput(addDays(new Date(), -(days - 1))))
  const hourFormat = (value: number) => formatHours(value, language)
  const percent = (value: number) => formatPercent(value, language, 0)

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <PageHeader title={t('admin.occupancy.title')} subtitle={t('admin.occupancy.subtitle')} />

      <section className="rounded-2xl bg-white p-6 shadow-soft" aria-label={t('admin.occupancy.period')}>
        <div className="flex flex-wrap items-end gap-4">
          <div role="group" aria-label={t('admin.occupancy.period')} className="flex gap-2">
            {PRESETS.map((days) => (
              <button
                key={days}
                type="button"
                aria-pressed={activePreset === days}
                onClick={() => preset(days)}
                className={cn(
                  'rounded-lg border px-3.5 py-2 text-sm font-medium transition-colors',
                  activePreset === days ? 'border-primary-600 bg-primary-50 text-primary-800' : 'border-slate-200 text-slate-700 hover:bg-navy-50',
                )}
              >
                {days} {t('admin.days')}
              </button>
            ))}
          </div>
          <TextField label={t('bookings.filter.from')} type="date" value={draft.from} max={draft.to || undefined} onChange={(event) => setDraft({ ...draft, from: event.target.value })} />
          <TextField label={t('bookings.filter.to')} type="date" value={draft.to} min={draft.from || undefined} onChange={(event) => setDraft({ ...draft, to: event.target.value })} />
          <Button disabled={!valid} onClick={() => setRange(draft)}>
            {t('admin.occupancy.apply')}
          </Button>
        </div>
        {!valid && <p className="mt-3 text-sm text-red-700">{t('admin.occupancy.invalid')}</p>}
      </section>

      {stats.isPending && <LoadingState />}
      {stats.isError && <ErrorState message={t(apiMessageKey(stats.error))} onRetry={() => void stats.refetch()} />}

      {data && (
        <>
          <section aria-label={t('admin.dashboard.kpis')} className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <KpiCard icon={Gauge} label={t('admin.kpi.occupancy')} value={formatPercent(data.overallRate, language, 1)} hint={`${data.days} ${t('admin.days')}`} tone="gold" />
            <KpiCard icon={CalendarCheck} label={t('chart.col.bookings')} value={formatNumber(data.bookings, language)} hint={t('admin.occupancy.confirmed')} />
            <KpiCard icon={Clock} label={t('admin.occupancy.bookedHours')} value={formatHours(data.bookedHours, language)} hint={`${formatNumber(data.openHoursPerDay, language)} h / ${t('admin.occupancy.perDay')}`} tone="navy" />
            <KpiCard icon={XCircle} label={t('admin.occupancy.cancelled')} value={formatNumber(data.cancelledBookings, language)} hint={t('admin.occupancy.cancelled.hint')} tone="gold" />
          </section>

          <ChartCard
            title={t('admin.chart.trend')}
            description={t('admin.chart.trend.text')}
            table={{
              headers: [t('chart.col.date'), t('chart.col.rate'), t('chart.col.bookings'), t('chart.col.hours')],
              rows: data.daily.map((d) => [formatShortDate(d.date, language), formatPercent(d.rate, language, 1), d.bookings, formatHours(d.bookedHours, language)]),
            }}
          >
            <TrendChart points={data.daily.map((d) => ({ label: formatShortDate(d.date, language), value: d.rate }))} format={percent} ariaLabel={t('admin.chart.trend')} />
          </ChartCard>

          <div className="grid gap-6 xl:grid-cols-2">
            <ChartCard
              title={t('admin.chart.top')}
              description={t('admin.chart.top.text')}
              table={{
                headers: [t('chart.col.room'), t('chart.col.bookings'), t('chart.col.hours'), t('chart.col.rate')],
                rows: data.topRooms.map((r) => [`${r.name} (${r.building})`, r.bookings, formatHours(r.bookedHours, language), formatPercent(r.rate, language, 1)]),
              }}
            >
              <BarList
                emptyLabel={t('chart.empty')}
                items={data.topRooms.map((r) => ({ key: r.roomId, label: r.name, sublabel: r.building, value: r.bookings, display: `${r.bookings} ${t('chart.bookingsShort')}` }))}
              />
            </ChartCard>

            <ChartCard
              title={t('admin.chart.building')}
              description={t('admin.chart.building.text')}
              table={{
                headers: [t('rooms.filter.building'), t('chart.col.rate'), t('chart.col.bookings')],
                rows: data.byBuilding.map((b) => [b.building, formatPercent(b.rate, language, 1), b.bookings]),
              }}
            >
              <BarList
                emptyLabel={t('chart.empty')}
                max={1}
                items={data.byBuilding.map((b) => ({ key: b.building, label: b.building, sublabel: `${b.rooms} ${t('admin.occupancy.roomsShort')}`, value: b.rate, display: formatPercent(b.rate, language, 1) }))}
              />
            </ChartCard>

            <ChartCard
              title={t('admin.chart.type')}
              description={t('admin.chart.type.text')}
              table={{
                headers: [t('rooms.filter.type'), t('chart.col.rate'), t('chart.col.bookings')],
                rows: data.byType.map((b) => [t(`roomType.${b.type}` as TranslationKey), formatPercent(b.rate, language, 1), b.bookings]),
              }}
            >
              <BarList
                emptyLabel={t('chart.empty')}
                max={1}
                items={data.byType.map((b) => ({ key: b.type, label: t(`roomType.${b.type}` as TranslationKey), sublabel: `${b.rooms} ${t('admin.occupancy.roomsShort')}`, value: b.rate, display: formatPercent(b.rate, language, 1) }))}
              />
            </ChartCard>

            <ChartCard
              title={t('admin.chart.hours')}
              description={t('admin.chart.hours.text')}
              table={{ headers: [t('chart.col.hour'), t('chart.col.hours')], rows: data.byHour.map((h) => [`${h.hour}h`, formatHours(h.bookedHours, language)]) }}
            >
              <ColumnChart data={data.byHour.map((h) => ({ label: `${h.hour}h`, value: h.bookedHours }))} format={hourFormat} ariaLabel={t('admin.chart.hours')} />
            </ChartCard>
          </div>

          <ChartCard
            title={t('admin.chart.heatmap')}
            description={t('admin.chart.heatmap.text')}
            table={{
              headers: [t('chart.col.weekday'), t('chart.col.hour'), t('chart.col.hours')],
              rows: data.heatmap.filter((c) => c.bookedHours > 0).map((c) => [weekdays[c.weekday - 1], `${c.hour}h`, formatHours(c.bookedHours, language)]),
            }}
          >
            <Heatmap
              cells={data.heatmap.map((c) => ({ weekday: c.weekday, hour: c.hour, value: c.bookedHours }))}
              hours={data.byHour.map((h) => h.hour)}
              weekdayLabels={weekdays}
              format={hourFormat}
              ariaLabel={t('admin.chart.heatmap')}
            />
          </ChartCard>

          <section className="rounded-2xl bg-white p-6 shadow-soft" aria-labelledby="occ-rooms-title">
            <h2 id="occ-rooms-title" className="mb-4 text-lg font-semibold">
              {t('admin.occupancy.byRoom')}
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead className="border-b border-slate-200 text-xs uppercase tracking-wide text-navy-800">
                  <tr>
                    <th scope="col" className="px-3 py-2">{t('chart.col.room')}</th>
                    <th scope="col" className="px-3 py-2">{t('rooms.filter.type')}</th>
                    <th scope="col" className="px-3 py-2 text-right">{t('chart.col.bookings')}</th>
                    <th scope="col" className="px-3 py-2 text-right">{t('chart.col.hours')}</th>
                    <th scope="col" className="px-3 py-2 text-right">{t('chart.col.rate')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.byRoom.map((room) => (
                    <tr key={room.roomId}>
                      <td className="px-3 py-2.5">
                        <span className="font-medium text-navy-900">{room.name}</span>
                        <span className="ml-2 text-xs text-slate-500">{room.building}</span>
                      </td>
                      <td className="px-3 py-2.5 text-slate-600">{t(`roomType.${room.type}` as TranslationKey)}</td>
                      <td className="px-3 py-2.5 text-right tabular-nums">{room.bookings}</td>
                      <td className="px-3 py-2.5 text-right tabular-nums">{formatHours(room.bookedHours, language)}</td>
                      <td className="px-3 py-2.5 text-right font-semibold tabular-nums text-navy-900">{formatPercent(room.rate, language, 1)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  )
}
