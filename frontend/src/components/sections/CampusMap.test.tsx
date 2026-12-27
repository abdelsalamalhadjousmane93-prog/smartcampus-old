import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { renderWithProviders } from '../../test/renderWithProviders'
import CampusMap from './CampusMap'

describe('CampusMap', () => {
  it('lists the three sites, the main campus first, and draws a marker for each', () => {
    const { container } = renderWithProviders(<CampusMap />)
    const items = screen.getAllByRole('button', { pressed: undefined }).filter((button) => button.hasAttribute('aria-pressed'))
    expect(items.map((item) => item.textContent)).toEqual([
      expect.stringContaining('Khouribga'),
      expect.stringContaining('Béni Mellal'),
      expect.stringContaining('Casablanca'),
    ])
    expect(items[0]).toHaveTextContent('Main campus')
    expect(container.querySelectorAll('.leaflet-marker-icon')).toHaveLength(3)
    expect(screen.getByRole('region', { name: /Interactive map/ })).toBeInTheDocument()
  })

  it('selects a site and offers a link to open it in OpenStreetMap', async () => {
    renderWithProviders(<CampusMap />)
    const casablanca = screen.getAllByRole('button').find((b) => b.getAttribute('aria-pressed') !== null && b.textContent?.includes('Casablanca'))!
    expect(casablanca).toHaveAttribute('aria-pressed', 'false')
    await userEvent.click(casablanca)
    expect(casablanca).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('link', { name: /Open in OpenStreetMap/ })).toHaveAttribute('href', expect.stringContaining('33.5731'))
  })

  it('is shown in French when the language is French', () => {
    renderWithProviders(<CampusMap />, { language: 'fr' })
    expect(screen.getByText('Campus principal')).toBeInTheDocument()
  })
})
