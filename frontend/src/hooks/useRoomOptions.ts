import { useQuery } from '@tanstack/react-query'
import { searchRooms } from '../api/roomsApi'

/** Every active room (up to 50), used to fill room selectors. */
export function useRoomOptions() {
  return useQuery({
    queryKey: ['rooms', 'options'],
    queryFn: () => searchRooms({ size: 50 }),
    staleTime: 5 * 60 * 1000,
    select: (page) => page.content,
  })
}
