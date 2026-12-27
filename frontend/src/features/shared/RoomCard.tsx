import { Building2, CalendarPlus, Layers, Users } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Badge } from '../../components/ui/Badge'
import { buttonStyles } from '../../components/ui/buttonStyles'
import { useI18n } from '../../i18n/useI18n'
import type { TranslationKey } from '../../i18n/en'
import type { Room } from '../../types/booking'

interface RoomCardProps {
  room: Room
  /** Route of the booking form; the room id is appended as a query parameter. */
  bookingPath: string
}

export function RoomCard({ room, bookingPath }: RoomCardProps) {
  const { t } = useI18n()
  return (
    <article className="flex h-full flex-col rounded-2xl border border-slate-100 bg-white p-6 shadow-soft transition-shadow hover:shadow-card">
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-lg font-semibold">{room.name}</h3>
        <Badge tone="info">{t(`roomType.${room.type}` as TranslationKey)}</Badge>
      </div>

      <dl className="mt-4 space-y-2 text-sm text-slate-600">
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

      <div className="mt-auto pt-6">
        <Link to={`${bookingPath}?roomId=${room.id}`} className={buttonStyles('primary', 'sm', 'w-full')}>
          <CalendarPlus className="h-4 w-4" aria-hidden="true" />
          {t('rooms.book')}
        </Link>
      </div>
    </article>
  )
}
