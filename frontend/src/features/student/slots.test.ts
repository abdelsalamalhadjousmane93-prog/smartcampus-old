import { describe, expect, it } from 'vitest'
import { isBookable, suggestSlot } from './slots'

const at = (hours: number, minutes: number, seconds = 0) => new Date(2026, 11, 21, hours, minutes, seconds)

describe('suggestSlot', () => {
  it('starts at the next quarter hour and lasts one hour', () => {
    expect(suggestSlot(at(9, 7), at(18, 0), 30, 120)).toEqual({ date: '2026-12-21', start: '09:15', end: '10:15' })
  })

  it('keeps an exact quarter hour', () => {
    expect(suggestSlot(at(9, 15), at(18, 0), 30, 120)?.start).toBe('09:15')
  })

  it('rounds up when seconds have elapsed', () => {
    expect(suggestSlot(at(9, 15, 20), at(18, 0), 30, 120)?.start).toBe('09:30')
  })

  it('is capped by the end of the free window', () => {
    expect(suggestSlot(at(9, 0), at(9, 45), 30, 120)).toEqual({ date: '2026-12-21', start: '09:00', end: '09:45' })
  })

  it('is capped by the maximum duration of the role', () => {
    expect(suggestSlot(at(9, 0), at(18, 0), 30, 45)?.end).toBe('09:45')
  })

  it('returns null when less than the minimum duration remains', () => {
    expect(suggestSlot(at(9, 0), at(9, 20), 30, 120)).toBeNull()
  })
})

describe('isBookable', () => {
  it('follows the types allowed by the rules', () => {
    expect(isBookable('LAB', ['STUDY_ROOM', 'LAB'])).toBe(true)
    expect(isBookable('AMPHITHEATER', ['STUDY_ROOM', 'LAB'])).toBe(false)
  })

  it('does not hide anything while the rules are loading', () => {
    expect(isBookable('AMPHITHEATER', undefined)).toBe(true)
  })
})
