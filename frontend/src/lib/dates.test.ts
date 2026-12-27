import { describe, expect, it } from 'vitest'
import { addDays, isSameLocalDay, minutesBetween, minutesOfDay, startOfWeek, toDateInput, toInstant } from './dates'

describe('dates', () => {
  it('formats a local date as yyyy-MM-dd', () => {
    expect(toDateInput(new Date(2026, 11, 5))).toBe('2026-12-05')
  })

  it('finds the Monday of the week', () => {
    // Sunday 27 December 2026 belongs to the week starting Monday 21 December
    expect(toDateInput(startOfWeek(new Date(2026, 11, 27)))).toBe('2026-12-21')
    expect(toDateInput(startOfWeek(new Date(2026, 11, 21)))).toBe('2026-12-21')
    expect(toDateInput(startOfWeek(new Date(2026, 11, 23)))).toBe('2026-12-21')
  })

  it('adds days without mutating the original date', () => {
    const original = new Date(2026, 11, 30)
    expect(toDateInput(addDays(original, 3))).toBe('2027-01-02')
    expect(toDateInput(original)).toBe('2026-12-30')
  })

  it('builds an ISO instant from a local date and time', () => {
    const instant = new Date(toInstant('2026-12-22', '10:30'))
    expect(instant.getFullYear()).toBe(2026)
    expect(instant.getHours()).toBe(10)
    expect(instant.getMinutes()).toBe(30)
  })

  it('computes minutes of the day and durations', () => {
    expect(minutesOfDay(toInstant('2026-12-22', '14:15'))).toBe(14 * 60 + 15)
    expect(minutesBetween('10:00', '12:30')).toBe(150)
    expect(minutesBetween('12:00', '10:00')).toBe(-120)
  })

  it('compares local days', () => {
    expect(isSameLocalDay(toInstant('2026-12-22', '23:00'), new Date(2026, 11, 22))).toBe(true)
    expect(isSameLocalDay(toInstant('2026-12-22', '23:00'), new Date(2026, 11, 23))).toBe(false)
  })
})
