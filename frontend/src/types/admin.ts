import type { Role } from './api'
import type { BookingStatus, Equipment, RoomType } from './booking'

export interface AdminRoom {
  id: number
  name: string
  building: string
  floor: number
  capacity: number
  type: RoomType
  description: string | null
  active: boolean
  equipment: Equipment[]
  upcomingBookings: number
}

export interface RoomPayload {
  name: string
  building: string
  floor: number
  capacity: number
  type: RoomType
  description: string
  equipmentIds: number[]
}

export interface AdminRoomFilters {
  q?: string
  building?: string
  type?: RoomType | ''
  /** 'true' | 'false' | '' (all) */
  active?: string
  page?: number
  size?: number
}

export interface AdminEquipment {
  id: number
  name: string
  roomCount: number
}

export interface AdminUser {
  id: number
  firstName: string
  lastName: string
  email: string
  role: Role
  active: boolean
  locked: boolean
  failedAttempts: number
  createdAt: string
}

export interface AdminUserFilters {
  q?: string
  role?: Role | ''
  active?: string
  page?: number
  size?: number
}

export interface AdminBooking {
  id: number
  roomId: number
  roomName: string
  building: string
  userId: number
  bookerName: string
  bookerEmail: string
  bookerRole: Role
  startTime: string
  endTime: string
  purpose: string | null
  status: BookingStatus
  cancelReason: string | null
  createdAt: string
}

export interface AdminBookingFilters {
  q?: string
  roomId?: number
  status?: BookingStatus | ''
  from?: string
  to?: string
  page?: number
  size?: number
}

export type SecurityEventType = 'LOGIN_FAILED' | 'ACCOUNT_LOCKED'

export interface SecurityEvent {
  id: number
  userEmail: string
  type: SecurityEventType
  message: string
  createdAt: string
}

export interface AuditEntry {
  id: number
  adminEmail: string
  action: string
  targetType: string
  targetId: string | null
  details: string | null
  createdAt: string
}

export interface Overview {
  rooms: { total: number; active: number; inactive: number }
  users: { total: number; byRole: Record<Role, number>; deactivated: number; locked: number }
  bookings: {
    today: number
    next7Days: number
    upcoming: number
    created30d: number
    cancelled30d: number
    cancellationRate30d: number
  }
  security: { failedLogins24h: number; lockouts24h: number }
}

export interface RoomOccupancy {
  roomId: number
  name: string
  building: string
  type: RoomType
  capacity: number
  bookings: number
  bookedHours: number
  rate: number
}

export interface Occupancy {
  from: string
  to: string
  days: number
  openHoursPerDay: number
  overallRate: number
  bookedHours: number
  bookings: number
  cancelledBookings: number
  byRoom: RoomOccupancy[]
  topRooms: RoomOccupancy[]
  byBuilding: Array<{ building: string; rooms: number; bookings: number; bookedHours: number; rate: number }>
  byType: Array<{ type: RoomType; rooms: number; bookings: number; bookedHours: number; rate: number }>
  daily: Array<{ date: string; bookings: number; bookedHours: number; rate: number }>
  byHour: Array<{ hour: number; bookedHours: number }>
  /** weekday: 1 = Monday ... 7 = Sunday */
  heatmap: Array<{ weekday: number; hour: number; bookedHours: number }>
}
