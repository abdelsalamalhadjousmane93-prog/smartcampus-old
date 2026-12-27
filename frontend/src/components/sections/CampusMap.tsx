import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { ExternalLink, MapPin, Star } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { campusSites } from '../../config/campuses'
import type { CampusSite } from '../../config/campuses'
import { useI18n } from '../../i18n/useI18n'
import { cn } from '../../lib/cn'

const TILES = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png'
const ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'

function pin(main: boolean) {
  const color = main ? '#0e7c66' : '#12213a'
  return L.divIcon({
    className: 'campus-pin',
    html: `<span style="display:block;width:30px;height:30px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);background:${color};border:3px solid #fff;box-shadow:0 2px 8px rgba(18,33,58,.45)"></span>${
      main ? '<span style="position:absolute;left:9px;top:5px;width:12px;height:12px;border-radius:50%;background:#f2b134"></span>' : ''
    }`,
    iconSize: [30, 30],
    iconAnchor: [15, 30],
    popupAnchor: [0, -28],
    tooltipAnchor: [16, -14],
  })
}

/** Interactive map of the three campus sites (OpenStreetMap tiles) with a list that drives it. */
export default function CampusMap() {
  const { t } = useI18n()
  const container = useRef<HTMLDivElement>(null)
  const map = useRef<L.Map | null>(null)
  const markers = useRef(new Map<string, L.Marker>())
  const [active, setActive] = useState<CampusSite['id']>('khouribga')

  useEffect(() => {
    if (!container.current) {
      return
    }
    const instance = L.map(container.current, { scrollWheelZoom: false, zoomControl: true })
    L.tileLayer(TILES, { attribution: ATTRIBUTION, maxZoom: 18 }).addTo(instance)

    const bounds = L.latLngBounds([])
    campusSites.forEach((site) => {
      const name = t(site.nameKey)
      const popup = document.createElement('div')
      const title = document.createElement('strong')
      title.textContent = name
      const text = document.createElement('p')
      text.textContent = t(site.textKey)
      text.style.margin = '4px 0 0'
      popup.append(title, text)
      const marker = L.marker([site.lat, site.lng], { icon: pin(site.main), title: name, alt: name, keyboard: true })
        .addTo(instance)
        .bindPopup(popup)
        .on('click', () => setActive(site.id))
      markers.current.set(site.id, marker)
      bounds.extend([site.lat, site.lng])
    })
    instance.fitBounds(bounds, { padding: [48, 48] })

    // Wheel zoom only after the user clicked the map, so the page can still be scrolled past it.
    instance.on('focus', () => instance.scrollWheelZoom.enable())
    instance.on('blur', () => instance.scrollWheelZoom.disable())
    map.current = instance
    const registry = markers.current
    return () => {
      instance.remove()
      map.current = null
      registry.clear()
    }
    // The map is created once; texts of the popups are those of the language at mount time.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const select = (site: CampusSite) => {
    setActive(site.id)
    map.current?.flyTo([site.lat, site.lng], 11, { duration: 1.1 })
    markers.current.get(site.id)?.openPopup()
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[22rem_1fr]">
      <ul className="space-y-3" aria-label={t('map.list')}>
        {campusSites.map((site) => (
          <li key={site.id}>
            <button
              type="button"
              onClick={() => select(site)}
              aria-pressed={active === site.id}
              className={cn(
                'flex w-full items-start gap-4 rounded-2xl border bg-white p-5 text-left shadow-soft transition-all focus-visible:outline-2 focus-visible:outline-primary-600',
                active === site.id ? 'border-primary-500 ring-2 ring-primary-200' : 'border-slate-100 hover:border-primary-200 hover:shadow-card',
              )}
            >
              <span
                className={cn(
                  'grid h-11 w-11 shrink-0 place-items-center rounded-xl',
                  site.main ? 'bg-primary-600 text-white' : 'bg-navy-100 text-navy-800',
                )}
              >
                {site.main ? <Star className="h-5 w-5" aria-hidden="true" /> : <MapPin className="h-5 w-5" aria-hidden="true" />}
              </span>
              <span className="min-w-0">
                <span className="block font-heading text-base font-semibold text-navy-900">{t(site.nameKey)}</span>
                <span className={cn('mt-0.5 block text-xs font-semibold uppercase tracking-wide', site.main ? 'text-primary-700' : 'text-slate-500')}>
                  {t(site.roleKey)}
                </span>
                <span className="mt-2 block text-sm text-slate-600">{t(site.textKey)}</span>
              </span>
            </button>
            {active === site.id && (
              <a
                href={`https://www.openstreetmap.org/?mlat=${site.lat}&mlon=${site.lng}#map=13/${site.lat}/${site.lng}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-flex items-center gap-1.5 px-2 text-sm font-medium text-primary-700 hover:underline"
              >
                {t('map.open')}
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            )}
          </li>
        ))}
      </ul>

      <div className="relative z-0 min-h-[22rem] overflow-hidden rounded-3xl bg-navy-50 shadow-card lg:min-h-[30rem]">
        <div ref={container} role="region" aria-label={t('map.label')} className="absolute inset-0" />
      </div>
    </div>
  )
}
