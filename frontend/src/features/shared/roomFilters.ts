import type { RoomType } from '../../types/booking'

/** Filters of the room catalogue, as edited in the UI (everything is a string or a list). */
export interface RoomFilterState {
  q: string
  type: RoomType | ''
  minCapacity: string
  building: string
  equipment: number[]
}

export const emptyRoomFilters: RoomFilterState = { q: '', type: '', minCapacity: '', building: '', equipment: [] }
