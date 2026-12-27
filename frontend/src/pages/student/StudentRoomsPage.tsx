import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { fetchEquipment, searchRooms } from '../../api/roomsApi'
import { PageHeader } from '../../components/ui/PageHeader'
import { Pagination } from '../../components/ui/Pagination'
import { EmptyState, ErrorState, LoadingState } from '../../components/ui/StateMessages'
import { RoomCard } from '../../features/shared/RoomCard'
import { RoomFiltersBar } from '../../features/shared/RoomFiltersBar'
import { emptyRoomFilters } from '../../features/shared/roomFilters'
import type { RoomFilterState } from '../../features/shared/roomFilters'
import { isBookable } from '../../features/student/slots'
import { useMySummary } from '../../features/student/useMySummary'
import { useDebouncedValue } from '../../hooks/useDebouncedValue'
import { usePageTitle } from '../../hooks/usePageTitle'
import { useI18n } from '../../i18n/useI18n'
import { apiMessageKey } from '../../lib/apiMessage'

/** STU-05: catalogue of rooms with filters, pagination and explicit empty / loading / error states. */
export default function StudentRoomsPage() {
  usePageTitle('meta.student.rooms')
  const { t } = useI18n()
  const [filters, setFilters] = useState<RoomFilterState>(emptyRoomFilters)
  const [page, setPage] = useState(0)

  const debounced = useDebouncedValue(filters)
  const summary = useMySummary()
  const equipment = useQuery({ queryKey: ['equipment'], queryFn: fetchEquipment, staleTime: 10 * 60 * 1000 })
  const rooms = useQuery({
    queryKey: ['rooms', 'search', debounced, page],
    queryFn: () =>
      searchRooms({
        q: debounced.q,
        type: debounced.type || undefined,
        minCapacity: Number(debounced.minCapacity) || undefined,
        building: debounced.building,
        equipment: debounced.equipment,
        page,
        size: 9,
      }),
    placeholderData: keepPreviousData,
  })

  const onFiltersChange = (next: RoomFilterState) => {
    setFilters(next)
    setPage(0)
  }

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader title={t('student.rooms.title')} subtitle={t('student.rooms.subtitle')} />
      <RoomFiltersBar value={filters} equipment={equipment.data ?? []} onChange={onFiltersChange} />

      <div className="mt-8" aria-live="polite">
        {rooms.isPending && <LoadingState />}
        {rooms.isError && <ErrorState message={t(apiMessageKey(rooms.error))} onRetry={() => void rooms.refetch()} />}
        {rooms.data && (
          <>
            <p className="mb-4 text-sm text-slate-600">
              {rooms.data.totalElements} {t('rooms.found')}
            </p>
            {rooms.data.content.length === 0 ? (
              <EmptyState message={t('rooms.empty')} />
            ) : (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {rooms.data.content.map((room) => (
                  <RoomCard
                    key={room.id}
                    room={room}
                    detailPath="/app/student/rooms"
                    bookable={isBookable(room.type, summary.data?.rules.allowedTypes)}
                  />
                ))}
              </div>
            )}
            <Pagination page={rooms.data.page} totalPages={rooms.data.totalPages} onChange={setPage} />
          </>
        )}
      </div>
    </div>
  )
}
