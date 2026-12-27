import { useQuery } from '@tanstack/react-query'
import {
  ArrowRight,
  CalendarCheck,
  CalendarClock,
  DoorOpen,
  Gauge,
  Lock,
  ShieldAlert,
  Users,
  XCircle,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { fetchOccupancy, fetchOverview, fetchSecurityEvents } from '../../api/adminApi'
import { Badge } from '../../components/ui/Badge'
import { ErrorState, LoadingState } from '../../components/ui/StateMessages'
import { useAuth } from '../../context/useAuth'
import { BarList } from '../../features/admin/charts/BarList'
import { ChartCard } from '../../features/admin/charts/ChartCard'
import { ColumnChart } from '../../features/admin/charts/ColumnChart'
import { Heatmap } from '../../features/admin/charts/Heatmap'
import { SERIES } from '../../features/admin/charts/palette'
import { StackedBar } from '../../features/admin/charts/StackedBar'
import { TrendChart } from '../../features/admin/charts/TrendChart'
import { KpiCard } from '../../features/admin/KpiCard'
import { usePageTitle } from '../../hooks/usePageTitle'
import type { TranslationKey } from '../../i18n/en'
import { useI18n } from '../../i18n/useI18n'
import { apiMessageKey } from '../../lib/apiMessage'
import { toDateInput, addDays } from '../../lib/dates'
import { formatDateTime, formatHours, formatNumber, formatPercent, formatShortDate } from '../../lib/format'
import { useWeekdayLabels } from '../../features/admin/useWeekdayLabels'

/** Administrator home: KPI cards, trends, usage patterns and the latest security events. */
export default function AdminDashboardPage() {
  usePageTitle('meta.dashboard')
  const { t, language } = useI18n()
  const { user } = useAuth()
  const weekdays = useWeekdayLabels()

  const overview = useQuery({ queryKey: ['admin', 'overview'], queryFn: fetchOverview, refetchInterval: 60_000 })
  const occupancy = useQuery({
    queryKey: ['admin', 'occupancy', 'dashboard'],
    queryFn: () => {
      const today = new Date()
      return fetchOccupancy(toDateInput(addDays(today, -13)), toDateInput(today))
    },
  })
  const events = useQuery({ queryKey: ['admin', 'events', 'recent'], queryFn: () => fetchSecurityEvents({ size: 5 }) })

  if (!user) {
    return null
  }

  const o = overview.data
  const occ = occupancy.data
  const hourFormat = (value: number) => formatHours(value, language)

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <header>
        <h1 className="text-3xl font-semibold">
          {t('app.welcome')}, {user.firstName}
        </h1>
        <div className="mt-3 h-1 w-14 rounded-full bg-gold-400" aria-hidden="true" />
        <p className="mt-4 max-w-2xl text-slate-600">{t('admin.dashboard.subtitle')}</p>
      </header>

      {overview.isPending && <LoadingState />}
      {overview.isError && <ErrorState message={t(apiMessageKey(overview.error))} onRetry={() => void overview.refetch()} />}

      {o && (
        <section aria-label={t('admin.dashboard.kpis')} className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <KpiCard icon={DoorOpen} label={t('admin.kpi.rooms')} value={`${o.rooms.active} / ${o.rooms.total}`} hint={t('admin.kpi.rooms.hint')} />
          <KpiCard icon={CalendarCheck} label={t('admin.kpi.today')} value={formatNumber(o.bookings.today, language)} hint={`${o.bookings.next7Days} ${t('admin.kpi.next7')}`} tone="navy" />
          <KpiCard
            icon={Gauge}
            label={t('admin.kpi.occupancy')}
            value={occ ? formatPercent(occ.overallRate, language, 1) : '-'}
            hint={t('admin.kpi.occupancy.hint')}
            tone="gold"
          />
          <KpiCard icon={CalendarClock} label={t('admin.kpi.upcoming')} value={formatNumber(o.bookings.upcoming, language)} hint={t('admin.kpi.upcoming.hint')} />
          <KpiCard icon={Users} label={t('admin.kpi.users')} value={formatNumber(o.users.total, language)} hint={`${o.users.deactivated} ${t('admin.kpi.deactivated')}`} tone="navy" />
          <KpiCard
            icon={XCircle}
            label={t('admin.kpi.cancellations')}
            value={formatPercent(o.bookings.cancellationRate30d, language, 1)}
            hint={`${o.bookings.cancelled30d} / ${o.bookings.created30d} (30 ${t('admin.days')})`}
            tone="gold"
          />
          <KpiCard icon={ShieldAlert} label={t('admin.kpi.failedLogins')} value={formatNumber(o.security.failedLogins24h, language)} hint={t('admin.kpi.last24h')} tone={o.security.failedLogins24h > 10 ? 'danger' : 'primary'} />
          <KpiCard icon={Lock} label={t('admin.kpi.locked')} value={formatNumber(o.users.locked, language)} hint={`${o.security.lockouts24h} ${t('admin.kpi.lockouts24h')}`} tone={o.users.locked > 0 ? 'danger' : 'primary'} />
        </section>
      )}

      {occupancy.isError && <ErrorState message={t(apiMessageKey(occupancy.error))} onRetry={() => void occupancy.refetch()} />}

      {occ && (
        <>
          <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
            <ChartCard
              title={t('admin.chart.trend')}
              description={t('admin.chart.trend.text')}
              table={{
                headers: [t('chart.col.date'), t('chart.col.rate'), t('chart.col.bookings')],
                rows: occ.daily.map((d) => [formatShortDate(d.date, language), formatPercent(d.rate, language, 1), d.bookings]),
              }}
            >
              <TrendChart
                points={occ.daily.map((d) => ({ label: formatShortDate(d.date, language), value: d.rate }))}
                format={(value) => formatPercent(value, language, 0)}
                ariaLabel={t('admin.chart.trend')}
              />
            </ChartCard>

            <ChartCard
              title={t('admin.chart.top')}
              description={t('admin.chart.top.text')}
              table={{
                headers: [t('chart.col.room'), t('chart.col.bookings'), t('chart.col.hours')],
                rows: occ.topRooms.map((r) => [r.name, r.bookings, formatHours(r.bookedHours, language)]),
              }}
            >
              <BarList
                emptyLabel={t('chart.empty')}
                items={occ.topRooms.map((r) => ({
                  key: r.roomId,
                  label: r.name,
                  sublabel: r.building,
                  value: r.bookings,
                  display: `${r.bookings} ${t('chart.bookingsShort')}`,
                }))}
              />
            </ChartCard>
          </div>

          <div className="grid gap-6 xl:grid-cols-2">
            <ChartCard
              title={t('admin.chart.hours')}
              description={t('admin.chart.hours.text')}
              table={{
                headers: [t('chart.col.hour'), t('chart.col.hours')],
                rows: occ.byHour.map((h) => [`${h.hour}h`, formatHours(h.bookedHours, language)]),
              }}
            >
              <ColumnChart data={occ.byHour.map((h) => ({ label: `${h.hour}h`, value: h.bookedHours }))} format={hourFormat} ariaLabel={t('admin.chart.hours')} />
            </ChartCard>

            <ChartCard
              title={t('admin.chart.heatmap')}
              description={t('admin.chart.heatmap.text')}
              table={{
                headers: [t('chart.col.weekday'), t('chart.col.hour'), t('chart.col.hours')],
                rows: occ.heatmap.filter((c) => c.bookedHours > 0).map((c) => [weekdays[c.weekday - 1], `${c.hour}h`, formatHours(c.bookedHours, language)]),
              }}
            >
              <Heatmap
                cells={occ.heatmap.map((c) => ({ weekday: c.weekday, hour: c.hour, value: c.bookedHours }))}
                hours={occ.byHour.map((h) => h.hour)}
                weekdayLabels={weekdays}
                format={hourFormat}
                ariaLabel={t('admin.chart.heatmap')}
              />
            </ChartCard>
          </div>
        </>
      )}

      <div className="grid items-start gap-6 xl:grid-cols-2">
        {o && (
          <ChartCard
            title={t('admin.chart.users')}
            description={t('admin.chart.users.text')}
            table={{
              headers: [t('admin.users.col.role'), t('chart.col.count')],
              rows: (['STUDENT', 'STAFF', 'ADMIN'] as const).map((role) => [t(`app.role.${role}` as TranslationKey), o.users.byRole[role] ?? 0]),
            }}
          >
            <StackedBar
              ariaLabel={t('admin.chart.users')}
              segments={(['STUDENT', 'STAFF', 'ADMIN'] as const).map((role, index) => ({
                key: role,
                label: t(`app.role.${role}` as TranslationKey),
                value: o.users.byRole[role] ?? 0,
                color: SERIES[index],
              }))}
            />
          </ChartCard>
        )}

        <section className="rounded-2xl bg-white p-6 shadow-soft" aria-labelledby="recent-events-title">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 id="recent-events-title" className="text-lg font-semibold">
              {t('admin.events.recent')}
            </h2>
            <Link to="/app/admin/security" className="inline-flex items-center gap-1 text-sm font-medium text-primary-700 hover:underline">
              {t('admin.events.viewAll')}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
          {events.isPending && <LoadingState />}
          {events.data && events.data.content.length === 0 && <p className="py-6 text-center text-sm text-slate-500">{t('admin.events.empty')}</p>}
          {events.data && events.data.content.length > 0 && (
            <ul className="divide-y divide-slate-100">
              {events.data.content.map((event) => (
                <li key={event.id} className="flex items-start justify-between gap-3 py-3 text-sm">
                  <div className="min-w-0">
                    <p className="truncate font-medium text-navy-900">{event.userEmail}</p>
                    <p className="text-xs text-slate-500">{formatDateTime(event.createdAt, language)}</p>
                  </div>
                  <Badge tone={event.type === 'ACCOUNT_LOCKED' ? 'danger' : 'gold'}>{t(`admin.event.${event.type}` as TranslationKey)}</Badge>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  )
}
