import { http } from './http'
import type { Availability, Equipment, PageResponse, Room, RoomFilters, ScheduleEntry } from '../types/booking'

export async function searchRooms(filters: RoomFilters = {}): Promise<PageResponse<Room>> {
  const params = new URLSearchParams()
  if (filters.minCapacity) params.set('minCapacity', String(filters.minCapacity))
  if (filters.type) params.set('type', filters.type)
  if (filters.building?.trim()) params.set('building', filters.building.trim())
  if (filters.q?.trim()) params.set('q', filters.q.trim())
  filters.equipment?.forEach((id) => params.append('equipment', String(id)))
  params.set('page', String(filters.page ?? 0))
  params.set('size', String(filters.size ?? 12))
  const response = await http.get<PageResponse<Room>>('/rooms', { params })
  return response.data
}

export async function fetchRoom(id: number): Promise<Room> {
  const response = await http.get<Room>(`/rooms/${id}`)
  return response.data
}

export async function fetchEquipment(): Promise<Equipment[]> {
  const response = await http.get<Equipment[]>('/equipment')
  return response.data
}

export async function fetchAvailability(roomId: number, date: string): Promise<Availability> {
  const response = await http.get<Availability>(`/rooms/${roomId}/availability`, { params: { date } })
  return response.data
}

export async function fetchSchedule(roomId: number, weekStart: string): Promise<ScheduleEntry[]> {
  const response = await http.get<ScheduleEntry[]>(`/rooms/${roomId}/schedule`, { params: { weekStart } })
  return response.data
}
