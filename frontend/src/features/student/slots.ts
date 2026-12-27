/** Suggested booking slot starting at the next quarter hour, within a free window. */
export interface SuggestedSlot {
  date: string
  start: string
  end: string
}

const pad = (value: number) => String(value).padStart(2, '0')

export function toTimeInput(date: Date): string {
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`
}

/**
 * Starts at the next quarter hour and lasts one hour at most; capped by `maxMinutes` and by the end of the free
 * window. Returns null when the remaining time is shorter than `minMinutes` or the slot would cross midnight.
 */
export function suggestSlot(now: Date, freeUntil: Date, minMinutes: number, maxMinutes: number): SuggestedSlot | null {
  const start = new Date(now)
  start.setSeconds(0, 0)
  start.setMinutes(Math.ceil((start.getMinutes() + (now.getSeconds() > 0 ? 1 : 0)) / 15) * 15)
  const room = Math.floor((freeUntil.getTime() - start.getTime()) / 60_000)
  const length = Math.min(60, maxMinutes, room)
  if (length < minMinutes) {
    return null
  }
  const end = new Date(start.getTime() + length * 60_000)
  if (end.getDate() !== start.getDate()) {
    return null
  }
  const date = `${start.getFullYear()}-${pad(start.getMonth() + 1)}-${pad(start.getDate())}`
  return { date, start: toTimeInput(start), end: toTimeInput(end) }
}

/** Room types a role may book, so the UI can flag the others without hard-coding roles. */
export function isBookable(type: string, allowed: string[] | undefined): boolean {
  return allowed ? allowed.includes(type) : true
}
