export type RoomType = 'STUDY_ROOM' | 'LAB' | 'CLASSROOM' | 'AMPHITHEATER'
export type BookingStatus = 'CONFIRMED' | 'CANCELLED'

export const ROOM_TYPES: RoomType[] = ['STUDY_ROOM', 'LAB', 'CLASSROOM', 'AMPHITHEATER']

export interface Room {
  id: number
  name: string
  building: string
  floor: number
  capacity: number
  type: RoomType
  description: string | null
  active: boolean
  equipment: string[]
}

export interface Equipment {
  id: number
  name: string
}

export interface PageResponse<T> {
  content: T[]
  page: number
  size: number
  totalElements: number
  totalPages: number
}

export interface RoomFilters {
  minCapacity?: number
  type?: RoomType
  building?: string
  q?: string
  equipment?: number[]
  page?: number
  size?: number
}

export interface Booking {
  id: number
  roomId: number
  roomName: string
  building: string
  userId: number
  bookerName: string
  startTime: string
  endTime: string
  purpose: string | null
  status: BookingStatus
  cancelReason: string | null
  seriesId: string | null
  createdAt: string
}

export interface CreateBookingPayload {
  roomId: number
  startTime: string
  endTime: string
  purpose?: string
}

export interface RecurringBookingPayload extends CreateBookingPayload {
  weeks: number
}

export interface SkippedOccurrence {
  startTime: string
  endTime: string
  reason: string
}

export interface RecurringBookingResult {
  seriesId: string
  created: Booking[]
  skipped: SkippedOccurrence[]
}

export interface BusySlot {
  startTime: string
  endTime: string
}

export interface Availability {
  roomId: number
  date: string
  opensAt: string
  closesAt: string
  timeZone: string
  busy: BusySlot[]
}

export interface ScheduleEntry {
  id: number
  startTime: string
  endTime: string
  purpose: string | null
  bookerName: string
  bookerEmail: string
  mine: boolean
}

export type BookingScope = 'UPCOMING' | 'PAST'

export interface BookingFilters {
  scope?: BookingScope
  status?: BookingStatus
  roomId?: number
  from?: string
  to?: string
  page?: number
  size?: number
}
