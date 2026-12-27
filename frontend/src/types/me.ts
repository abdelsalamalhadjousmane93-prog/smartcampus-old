import type { Role } from './api'
import type { Booking, Room, RoomType } from './booking'

export interface BookingRulesView {
  allowedTypes: RoomType[]
  minDurationMinutes: number
  maxDurationMinutes: number
  opensAt: string
  closesAt: string
  maxAdvanceDays: number
  cancelDeadlineHours: number
}

export interface MySummary {
  role: Role
  upcomingBookings: number
  /** null when the role has no limit. */
  maxActiveBookings: number | null
  remainingBookings: number | null
  nextBookings: Booking[]
  bookingsThisMonth: number
  hoursThisMonth: number
  rules: BookingRulesView
}

export interface FreeRoom {
  room: Room
  freeUntil: string
  freeMinutes: number
}

export interface FreeRooms {
  campusOpen: boolean
  closesAt: string | null
  rooms: FreeRoom[]
}
