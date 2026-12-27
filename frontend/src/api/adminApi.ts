import { http } from './http'
import type {
  AdminBooking,
  AdminBookingFilters,
  AdminEquipment,
  AdminRoom,
  AdminRoomFilters,
  AdminUser,
  AdminUserFilters,
  AuditEntry,
  Occupancy,
  Overview,
  RoomPayload,
  SecurityEvent,
  SecurityEventType,
} from '../types/admin'
import type { Role } from '../types/api'
import type { Booking, PageResponse } from '../types/booking'

type Params = Record<string, string | number | boolean>

function clean(params: Record<string, string | number | boolean | undefined | null>): Params {
  const result: Params = {}
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') {
      result[key] = typeof value === 'string' ? value.trim() : value
    }
  }
  return result
}

// ---- rooms (ADM-01)
export async function fetchAdminRooms(filters: AdminRoomFilters = {}): Promise<PageResponse<AdminRoom>> {
  const params = clean({ q: filters.q, building: filters.building, type: filters.type, active: filters.active, page: filters.page ?? 0, size: filters.size ?? 10 })
  return (await http.get<PageResponse<AdminRoom>>('/admin/rooms', { params })).data
}

export async function fetchBuildings(): Promise<string[]> {
  return (await http.get<string[]>('/admin/rooms/buildings')).data
}

export async function fetchUpcomingBookings(roomId: number): Promise<Booking[]> {
  return (await http.get<Booking[]>(`/admin/rooms/${roomId}/upcoming-bookings`)).data
}

export async function createRoom(payload: RoomPayload): Promise<AdminRoom> {
  return (await http.post<AdminRoom>('/admin/rooms', payload)).data
}

export async function updateRoom(id: number, payload: RoomPayload): Promise<AdminRoom> {
  return (await http.put<AdminRoom>(`/admin/rooms/${id}`, payload)).data
}

export async function setRoomActive(id: number, active: boolean): Promise<AdminRoom> {
  return (await http.patch<AdminRoom>(`/admin/rooms/${id}/status`, { active })).data
}

// ---- equipment (ADM-01)
export async function fetchAdminEquipment(): Promise<AdminEquipment[]> {
  return (await http.get<AdminEquipment[]>('/admin/equipment')).data
}

export async function createEquipment(name: string): Promise<AdminEquipment> {
  return (await http.post<AdminEquipment>('/admin/equipment', { name })).data
}

export async function renameEquipment(id: number, name: string): Promise<AdminEquipment> {
  return (await http.put<AdminEquipment>(`/admin/equipment/${id}`, { name })).data
}

export async function deleteEquipment(id: number): Promise<void> {
  await http.delete(`/admin/equipment/${id}`)
}

// ---- users (ADM-02)
export async function fetchAdminUsers(filters: AdminUserFilters = {}): Promise<PageResponse<AdminUser>> {
  const params = clean({ q: filters.q, role: filters.role, active: filters.active, page: filters.page ?? 0, size: filters.size ?? 10 })
  return (await http.get<PageResponse<AdminUser>>('/admin/users', { params })).data
}

export async function changeUserRole(id: number, role: Role): Promise<AdminUser> {
  return (await http.patch<AdminUser>(`/admin/users/${id}/role`, { role })).data
}

export async function setUserActive(id: number, active: boolean): Promise<AdminUser> {
  return (await http.patch<AdminUser>(`/admin/users/${id}/status`, { active })).data
}

export async function unlockUser(id: number): Promise<AdminUser> {
  return (await http.post<AdminUser>(`/admin/users/${id}/unlock`)).data
}

// ---- bookings supervision (ADM-03)
function bookingParams(filters: AdminBookingFilters) {
  return clean({ q: filters.q, roomId: filters.roomId, status: filters.status, from: filters.from, to: filters.to })
}

export async function fetchAdminBookings(filters: AdminBookingFilters = {}): Promise<PageResponse<AdminBooking>> {
  const params = { ...bookingParams(filters), page: filters.page ?? 0, size: filters.size ?? 10 }
  return (await http.get<PageResponse<AdminBooking>>('/admin/bookings', { params })).data
}

export async function cancelBookingAsAdmin(id: number, reason: string): Promise<AdminBooking> {
  return (await http.post<AdminBooking>(`/admin/bookings/${id}/cancel`, { reason })).data
}

/** Downloads the CSV export of the bookings matching the filters. */
export async function downloadBookingsCsv(filters: AdminBookingFilters): Promise<void> {
  const response = await http.get<Blob>('/admin/bookings/export', { params: bookingParams(filters), responseType: 'blob' })
  const url = URL.createObjectURL(response.data)
  const link = document.createElement('a')
  link.href = url
  link.download = 'smartcampus-bookings.csv'
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}

// ---- monitoring
export async function fetchSecurityEvents(params: {
  type?: SecurityEventType | ''
  q?: string
  page?: number
  size?: number
}): Promise<PageResponse<SecurityEvent>> {
  const query = clean({ type: params.type, q: params.q, page: params.page ?? 0, size: params.size ?? 15 })
  return (await http.get<PageResponse<SecurityEvent>>('/admin/security-events', { params: query })).data
}

export async function fetchAuditLog(page = 0, size = 15): Promise<PageResponse<AuditEntry>> {
  return (await http.get<PageResponse<AuditEntry>>('/admin/audit-log', { params: { page, size } })).data
}

// ---- statistics (ADM-04)
export async function fetchOverview(): Promise<Overview> {
  return (await http.get<Overview>('/admin/stats/overview')).data
}

export async function fetchOccupancy(from: string, to: string): Promise<Occupancy> {
  return (await http.get<Occupancy>('/admin/stats/occupancy', { params: { from, to } })).data
}
