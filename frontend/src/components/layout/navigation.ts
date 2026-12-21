import { LayoutDashboard } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { TranslationKey } from '../../i18n/en'
import type { Role } from '../../types/api'

export interface NavItem {
  to: string
  labelKey: TranslationKey
  icon: LucideIcon
}

const common: NavItem[] = [{ to: '/app', labelKey: 'app.nav.dashboard', icon: LayoutDashboard }]

/**
 * Sidebar entries per role. Each new space adds its pages here
 * (rooms, bookings, schedule, administration...).
 */
const byRole: Record<Role, NavItem[]> = {
  STUDENT: [],
  STAFF: [],
  ADMIN: [],
}

export function navigationFor(role: Role): NavItem[] {
  return [...common, ...byRole[role]]
}
