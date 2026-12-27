import { BarChart3, CalendarDays, CalendarPlus, ClipboardList, DoorOpen, LayoutDashboard, ListChecks, ShieldCheck, Users, Wrench } from 'lucide-react'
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
  STUDENT: [
    { to: '/app/student/rooms', labelKey: 'app.nav.student.rooms', descriptionKey: 'app.nav.student.rooms.text', icon: DoorOpen },
    { to: '/app/student/bookings', labelKey: 'app.nav.bookings', descriptionKey: 'app.nav.student.bookings.text', icon: ListChecks },
  ],
  STAFF: [
    { to: '/app/staff/rooms', labelKey: 'app.nav.rooms', descriptionKey: 'app.nav.rooms.text', icon: DoorOpen },
    { to: '/app/staff/book', labelKey: 'app.nav.book', descriptionKey: 'app.nav.book.text', icon: CalendarPlus },
    { to: '/app/staff/schedule', labelKey: 'app.nav.schedule', descriptionKey: 'app.nav.schedule.text', icon: CalendarDays },
    { to: '/app/staff/bookings', labelKey: 'app.nav.bookings', descriptionKey: 'app.nav.bookings.text', icon: ListChecks },
  ],
  ADMIN: [
    { to: '/app/admin/occupancy', labelKey: 'app.nav.occupancy', descriptionKey: 'app.nav.occupancy.text', icon: BarChart3 },
    { to: '/app/admin/rooms', labelKey: 'app.nav.admin.rooms', descriptionKey: 'app.nav.admin.rooms.text', icon: DoorOpen },
    { to: '/app/admin/equipment', labelKey: 'app.nav.equipment', descriptionKey: 'app.nav.equipment.text', icon: Wrench },
    { to: '/app/admin/users', labelKey: 'app.nav.users', descriptionKey: 'app.nav.users.text', icon: Users },
    { to: '/app/admin/bookings', labelKey: 'app.nav.admin.bookings', descriptionKey: 'app.nav.admin.bookings.text', icon: ClipboardList },
    { to: '/app/admin/security', labelKey: 'app.nav.security', descriptionKey: 'app.nav.security.text', icon: ShieldCheck },
  ],
}

export function navigationFor(role: Role): NavItem[] {
  return [...common, ...byRole[role]]
}
