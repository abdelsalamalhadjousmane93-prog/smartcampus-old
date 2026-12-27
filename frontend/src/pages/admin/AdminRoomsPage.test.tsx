import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import * as adminApi from '../../api/adminApi'
import { apiFailure, makeAdminRoom, makeBooking, pageOf, signInAs } from '../../test/fixtures'
import { renderWithProviders } from '../../test/renderWithProviders'
import AdminRoomsPage from './AdminRoomsPage'

function setup(rooms = [makeAdminRoom(), makeAdminRoom({ id: 2, name: 'Lab 2', active: false, upcomingBookings: 0 })]) {
  signInAs('ADMIN')
  vi.spyOn(adminApi, 'fetchBuildings').mockResolvedValue(['Main Hall'])
  vi.spyOn(adminApi, 'fetchAdminEquipment').mockResolvedValue([{ id: 1, name: 'Projector', roomCount: 1 }])
  const list = vi.spyOn(adminApi, 'fetchAdminRooms').mockResolvedValue(pageOf(rooms))
  renderWithProviders(<AdminRoomsPage />)
  return list
}

describe('AdminRoomsPage', () => {
  it('lists active and inactive rooms with their status', async () => {
    setup()
    expect(await screen.findByText('Amphitheater 1')).toBeInTheDocument()
    expect(screen.getByText('Lab 2')).toBeInTheDocument()
    expect(screen.getAllByText('Active', { selector: 'span' }).length).toBeGreaterThan(0)
    expect(screen.getByText('Inactive', { selector: 'span' })).toBeInTheDocument()
  })

  it('confirms before deactivating a room without upcoming bookings', async () => {
    setup()
    const toggle = vi.spyOn(adminApi, 'setRoomActive').mockResolvedValue(makeAdminRoom({ active: false }))
    await screen.findByText('Amphitheater 1')

    await userEvent.click(screen.getByRole('button', { name: 'Deactivate Amphitheater 1' }))
    const dialog = await screen.findByRole('alertdialog')
    expect(toggle).not.toHaveBeenCalled()
    await userEvent.click(within(dialog).getByRole('button', { name: 'Deactivate' }))

    await waitFor(() => expect(toggle).toHaveBeenCalledWith(1, false))
    expect(await screen.findByText('Room deactivated.')).toBeInTheDocument()
  })

  it('lists the blocking bookings instead of deactivating a room that still has some (RG7)', async () => {
    setup([makeAdminRoom({ upcomingBookings: 2 })])
    const toggle = vi.spyOn(adminApi, 'setRoomActive')
    vi.spyOn(adminApi, 'fetchUpcomingBookings').mockResolvedValue([makeBooking({ bookerName: 'Pr. Karoum' })])
    await screen.findByText('Amphitheater 1')

    await userEvent.click(screen.getByRole('button', { name: 'Deactivate Amphitheater 1' }))

    const dialog = await screen.findByRole('dialog', { name: 'Deactivation impossible' })
    expect(await within(dialog).findByText('Pr. Karoum')).toBeInTheDocument()
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument()
    expect(toggle).not.toHaveBeenCalled()
  })

  it('shows the API error when the backend refuses the change', async () => {
    setup()
    vi.spyOn(adminApi, 'setRoomActive').mockRejectedValue(apiFailure(409, 'ROOM_HAS_FUTURE_BOOKINGS'))
    await screen.findByText('Amphitheater 1')

    await userEvent.click(screen.getByRole('button', { name: 'Deactivate Amphitheater 1' }))
    await userEvent.click(within(await screen.findByRole('alertdialog')).getByRole('button', { name: 'Deactivate' }))

    expect(await screen.findByText('This room still has upcoming bookings; cancel them first.')).toBeInTheDocument()
  })

  it('validates the creation form and sends the new room', async () => {
    setup()
    const create = vi.spyOn(adminApi, 'createRoom').mockResolvedValue(makeAdminRoom({ id: 9, name: 'Lab 9' }))
    await screen.findByText('Amphitheater 1')

    await userEvent.click(screen.getByRole('button', { name: 'New room' }))
    const dialog = await screen.findByRole('dialog', { name: 'New room' })
    await userEvent.click(within(dialog).getByRole('button', { name: 'Save' }))
    expect((await within(dialog).findAllByText('This field is required.')).length).toBe(2)
    expect(create).not.toHaveBeenCalled()

    await userEvent.type(within(dialog).getByLabelText('Name'), 'Lab 9')
    await userEvent.type(within(dialog).getByLabelText('Building'), 'Science')
    await userEvent.click(within(dialog).getByLabelText('Projector'))
    await userEvent.click(within(dialog).getByRole('button', { name: 'Save' }))

    await waitFor(() => expect(create).toHaveBeenCalled())
    expect(create.mock.calls[0][0]).toMatchObject({ name: 'Lab 9', building: 'Science', capacity: 30, equipmentIds: [1] })
    expect(await screen.findByText('Room created.')).toBeInTheDocument()
  })
})
