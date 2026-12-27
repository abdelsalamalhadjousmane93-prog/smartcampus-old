import { useQuery } from '@tanstack/react-query'
import { fetchMySummary } from '../../api/meApi'

/** Personal figures and booking rules of the signed-in user (also invalidated by every booking change). */
export function useMySummary() {
  return useQuery({ queryKey: ['bookings', 'summary'], queryFn: fetchMySummary, staleTime: 30_000 })
}
