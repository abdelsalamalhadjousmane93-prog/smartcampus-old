import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import * as roomsApi from '../../api/roomsApi'
import { makeRoom, pageOf } from '../../test/fixtures'
import { renderWithProviders } from '../../test/renderWithProviders'
import StaffRoomsPage from './StaffRoomsPage'

function setup(rooms = [makeRoom(), makeRoom({ id: 2, name: 'Classroom A101', type: 'CLASSROOM', capacity: 40 })]) {
  vi.spyOn(roomsApi, 'fetchEquipment').mockResolvedValue([
    { id: 1, name: 'Projector' },
    { id: 2, name: 'Whiteboard' },
  ])
  const search = vi.spyOn(roomsApi, 'searchRooms').mockResolvedValue(pageOf(rooms))
  renderWithProviders(<StaffRoomsPage />, { route: '/app/staff/rooms' })
  return search
}

describe('StaffRoomsPage', () => {
  it('shows a card per room with its equipment and a booking link', async () => {
    setup()
    expect(await screen.findByText('Amphitheater 1')).toBeInTheDocument()
    expect(screen.getByText('Classroom A101')).toBeInTheDocument()
    expect(screen.getAllByText('Microphone').length).toBeGreaterThan(0)
    const links = screen.getAllByRole('link', { name: 'Book this room' })
    expect(links[0]).toHaveAttribute('href', '/app/staff/book?roomId=1')
    expect(screen.getByText('2 rooms found')).toBeInTheDocument()
  })

  it('filters by room type', async () => {
    const search = setup()
    await screen.findByText('Amphitheater 1')

    await userEvent.selectOptions(screen.getByLabelText('Room type'), 'CLASSROOM')

    await waitFor(() => expect(search).toHaveBeenLastCalledWith(expect.objectContaining({ type: 'CLASSROOM', page: 0 })))
  })

  it('filters by equipment', async () => {
    const search = setup()
    await screen.findByText('Amphitheater 1')

    await userEvent.click(await screen.findByLabelText('Whiteboard'))

    await waitFor(() => expect(search).toHaveBeenLastCalledWith(expect.objectContaining({ equipment: [2] })))
  })

  it('shows an empty state when nothing matches', async () => {
    setup([])
    expect(await screen.findByText('No room matches your filters.')).toBeInTheDocument()
  })
})
