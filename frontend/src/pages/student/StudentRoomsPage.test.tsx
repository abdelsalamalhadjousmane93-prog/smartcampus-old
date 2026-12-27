import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import * as meApi from '../../api/meApi'
import * as roomsApi from '../../api/roomsApi'
import { apiFailure, makeRoom, makeSummary, pageOf } from '../../test/fixtures'
import { renderWithProviders } from '../../test/renderWithProviders'
import StudentRoomsPage from './StudentRoomsPage'

const study = makeRoom({ id: 1, name: 'Study Room 1', type: 'STUDY_ROOM', capacity: 8 })
const amphi = makeRoom({ id: 2, name: 'Amphitheater 1', type: 'AMPHITHEATER', capacity: 200 })

function setup(rooms = [study, amphi]) {
  vi.spyOn(meApi, 'fetchMySummary').mockResolvedValue(makeSummary())
  vi.spyOn(roomsApi, 'fetchEquipment').mockResolvedValue([{ id: 1, name: 'Projector' }])
  const search = vi.spyOn(roomsApi, 'searchRooms').mockResolvedValue(pageOf(rooms))
  renderWithProviders(<StudentRoomsPage />)
  return search
}

describe('StudentRoomsPage', () => {
  it('lists the rooms and links each one to its detail page', async () => {
    setup()
    expect(await screen.findByText('Study Room 1')).toBeInTheDocument()
    expect(screen.getByText('2 rooms found')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Book this room' })).toHaveAttribute('href', '/app/student/rooms/1')
  })

  it('flags the rooms the student cannot book and only offers their availability', async () => {
    setup()
    await screen.findByText('Amphitheater 1')
    expect(await screen.findByText('Reserved for staff - you can check its availability.')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'View availability' })).toHaveAttribute('href', '/app/student/rooms/2')
  })

  it('searches with the typed filters', async () => {
    const search = setup()
    await screen.findByText('Study Room 1')
    await userEvent.type(screen.getByLabelText('Search by name'), 'lab')
    await vi.waitFor(() => expect(search).toHaveBeenLastCalledWith(expect.objectContaining({ q: 'lab', page: 0 })))
  })

  it('shows an empty state', async () => {
    setup([])
    expect(await screen.findByText('No room matches your filters.')).toBeInTheDocument()
  })

  it('shows an error state with a retry button', async () => {
    vi.spyOn(meApi, 'fetchMySummary').mockResolvedValue(makeSummary())
    vi.spyOn(roomsApi, 'fetchEquipment').mockResolvedValue([])
    vi.spyOn(roomsApi, 'searchRooms').mockRejectedValue(apiFailure(500, 'INTERNAL_ERROR'))
    renderWithProviders(<StudentRoomsPage />)
    expect(await screen.findByRole('button', { name: 'Try again' })).toBeInTheDocument()
  })
})
