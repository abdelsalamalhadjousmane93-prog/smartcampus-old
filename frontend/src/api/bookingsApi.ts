import { http } from './http'
import type {
  Booking,
  BookingFilters,
  CreateBookingPayload,
  PageResponse,
  RecurringBookingPayload,
  RecurringBookingResult,
} from '../types/booking'

export async function createBooking(payload: CreateBookingPayload): Promise<Booking> {
  const response = await http.post<Booking>('/bookings', payload)
  return response.data
}

export async function createRecurringBooking(payload: RecurringBookingPayload): Promise<RecurringBookingResult> {
  const response = await http.post<RecurringBookingResult>('/bookings/recurring', payload)
  return response.data
}

export async function fetchMyBookings(filters: BookingFilters = {}): Promise<PageResponse<Booking>> {
  const params: Record<string, string | number> = { page: filters.page ?? 0, size: filters.size ?? 10 }
  if (filters.scope) params.scope = filters.scope
  if (filters.status) params.status = filters.status
  if (filters.roomId) params.roomId = filters.roomId
  if (filters.from) params.from = filters.from
  if (filters.to) params.to = filters.to
  const response = await http.get<PageResponse<Booking>>('/bookings/me', { params })
  return response.data
}

export async function cancelBooking(id: number): Promise<Booking> {
  const response = await http.patch<Booking>(`/bookings/${id}/cancel`)
  return response.data
}
