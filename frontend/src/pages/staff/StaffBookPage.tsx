import { useSearchParams } from 'react-router-dom'
import { PageHeader } from '../../components/ui/PageHeader'
import { ErrorState, LoadingState } from '../../components/ui/StateMessages'
import { BookingForm } from '../../features/staff/BookingForm'
import { useRoomOptions } from '../../hooks/useRoomOptions'
import { usePageTitle } from '../../hooks/usePageTitle'
import { useI18n } from '../../i18n/useI18n'
import { apiMessageKey } from '../../lib/apiMessage'

export default function StaffBookPage() {
  usePageTitle('meta.staff.book')
  const { t } = useI18n()
  const [searchParams] = useSearchParams()
  const rooms = useRoomOptions()
  const requestedRoom = Number(searchParams.get('roomId')) || undefined

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader title={t('book.title')} subtitle={t('book.subtitle')} />
      {rooms.isPending && <LoadingState />}
      {rooms.isError && <ErrorState message={t(apiMessageKey(rooms.error))} onRetry={() => void rooms.refetch()} />}
      {rooms.data && <BookingForm rooms={rooms.data} initialRoomId={requestedRoom} />}
    </div>
  )
}
