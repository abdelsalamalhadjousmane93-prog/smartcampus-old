import { CalendarDays, CalendarPlus, DoorOpen, LayoutDashboard, ListChecks } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { TranslationKey } from '../../i18n/en'
import type { Role } from '../../types/api'

export interface NavItem {
  to: string
  labelKey: TranslationKey
  /** Short description shown on the dashboard quick actions. */
  descriptionKey?: TranslationKey
  icon: LucideIcon
}

const common: NavItem[] = [{ to: '/app', labelKey: 'app.nav.dashboard', icon: LayoutDashboard }]

const byRole: Record<Role, NavItem[]> = {
  STUDENT: [],
  STAFF: [
    { to: '/app/staff/rooms', labelKey: 'app.nav.rooms', descriptionKey: 'app.nav.rooms.text', icon: DoorOpen },
    { to: '/app/staff/book', labelKey: 'app.nav.book', descriptionKey: 'app.nav.book.text', icon: CalendarPlus },
    { to: '/app/staff/schedule', labelKey: 'app.nav.schedule', descriptionKey: 'app.nav.schedule.text', icon: CalendarDays },
    { to: '/app/staff/bookings', labelKey: 'app.nav.bookings', descriptionKey: 'app.nav.bookings.text', icon: ListChecks },
  ],
  ADMIN: [],
}

export function navigationFor(role: Role): NavItem[] {
  return [...common, ...byRole[role]]
}
