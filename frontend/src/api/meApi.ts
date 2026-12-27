import { http } from './http'
import type { FreeRooms, MySummary } from '../types/me'

export async function fetchMySummary(): Promise<MySummary> {
  const response = await http.get<MySummary>('/me/summary')
  return response.data
}

export async function fetchFreeRooms(): Promise<FreeRooms> {
  const response = await http.get<FreeRooms>('/me/free-rooms')
  return response.data
}

/** Downloads the upcoming bookings as an iCalendar file (Google Calendar, Outlook, Apple Calendar...). */
export async function downloadCalendar(): Promise<void> {
  const response = await http.get<Blob>('/me/calendar.ics', { responseType: 'blob' })
  const url = URL.createObjectURL(response.data)
  const link = document.createElement('a')
  link.href = url
  link.download = 'smartcampus-bookings.ics'
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}
