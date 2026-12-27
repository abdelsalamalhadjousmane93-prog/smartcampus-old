import { Building2, CalendarPlus, CalendarSearch, Layers, Users } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Badge } from '../../components/ui/Badge'
import { buttonStyles } from '../../components/ui/buttonStyles'
import { useI18n } from '../../i18n/useI18n'
import type { TranslationKey } from '../../i18n/en'
import type { Room } from '../../types/booking'

interface RoomCardProps {
  room: Room
  /** Route of the booking form; the room id is appended as a query parameter. */
  bookingPath?: string
  /** Base route of the room detail page (the room id is appended); takes precedence over `bookingPath`. */
  detailPath?: string
  /** False when the user's role cannot book this room: the card then only offers its availability. */
  bookable?: boolean
}

export function RoomCard({ room, bookingPath = '', detailPath, bookable = true }: RoomCardProps) {
  const { t } = useI18n()
  const href = detailPath ? `${detailPath}/${room.id}` : `${bookingPath}?roomId=${room.id}`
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
        {!bookable && <p className="mb-3 text-xs font-medium text-navy-700">{t('rooms.restricted')}</p>}
        <Link to={href} className={buttonStyles(bookable ? 'primary' : 'outline', 'sm', 'w-full')}>
          {bookable ? <CalendarPlus className="h-4 w-4" aria-hidden="true" /> : <CalendarSearch className="h-4 w-4" aria-hidden="true" />}
          {bookable ? t('rooms.book') : t('rooms.viewAvailability')}
        </Link>
      </div>
    </article>
  )
}
