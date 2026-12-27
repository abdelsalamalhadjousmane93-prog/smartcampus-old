import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { renderWithProviders } from '../../../test/renderWithProviders'
import { BarList } from './BarList'
import { ChartCard } from './ChartCard'
import { ColumnChart } from './ColumnChart'
import { Heatmap } from './Heatmap'
import { StackedBar } from './StackedBar'
import { TrendChart } from './TrendChart'

describe('charts', () => {
  it('BarList shows an empty message without data and labels every bar otherwise', () => {
    const { rerender } = render(<BarList items={[]} emptyLabel="Nothing" />)
    expect(screen.getByText('Nothing')).toBeInTheDocument()
    rerender(<BarList emptyLabel="Nothing" items={[{ key: 1, label: 'Lab 1', value: 4, display: '4 bookings' }, { key: 2, label: 'Lab 2', value: 2, display: '2 bookings' }]} />)
    expect(screen.getByText('4 bookings')).toBeInTheDocument()
    expect(screen.getByText('Lab 2')).toBeInTheDocument()
  })

  it('StackedBar lists each segment with its count', () => {
    render(<StackedBar ariaLabel="Users" segments={[{ key: 'a', label: 'Student', value: 8, color: '#0a8f72' }, { key: 'b', label: 'Staff', value: 2, color: '#2f5fa8' }]} />)
    expect(screen.getByRole('img', { name: 'Users' })).toBeInTheDocument()
    expect(screen.getByText('Student')).toBeInTheDocument()
    expect(screen.getByText('8')).toBeInTheDocument()
  })

  it('TrendChart and ColumnChart render an accessible image', () => {
    render(
      <>
        <TrendChart ariaLabel="Trend" format={(v) => `${v}`} points={[{ label: 'a', value: 1 }, { label: 'b', value: 3 }]} />
        <ColumnChart ariaLabel="Columns" format={(v) => `${v}`} data={[{ label: '9h', value: 2 }, { label: '10h', value: 0 }]} />
      </>,
    )
    expect(screen.getByRole('img', { name: 'Trend' })).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'Columns' })).toBeInTheDocument()
  })

  it('Heatmap renders one cell per weekday and hour', () => {
    const cells = [{ weekday: 1, hour: 9, value: 2 }]
    const { container } = renderWithProviders(
      <Heatmap ariaLabel="Peaks" cells={cells} hours={[9, 10]} weekdayLabels={['Mon', 'Tue']} format={(v) => `${v} h`} />,
    )
    expect(container.querySelectorAll('span[title]').length).toBe(4)
    expect(container.querySelector('span[title="Mon 9h: 2 h"]')).not.toBeNull()
  })

  it('ChartCard switches to the table view of the data', async () => {
    renderWithProviders(
      <ChartCard title="My chart" table={{ headers: ['Room', 'Count'], rows: [['Lab 1', 3]] }}>
        <p>the chart</p>
      </ChartCard>,
    )
    expect(screen.getByText('the chart')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Table view' }))
    expect(screen.getByRole('columnheader', { name: 'Room' })).toBeInTheDocument()
    expect(screen.queryByText('the chart')).not.toBeInTheDocument()
  })
})
