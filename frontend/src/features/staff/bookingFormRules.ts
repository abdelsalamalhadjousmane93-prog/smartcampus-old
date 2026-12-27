export const MAX_BOOKING_MINUTES = 240
export const MIN_BOOKING_MINUTES = 30
export const MAX_WEEKS = 8

/** Limits of the form; the defaults are the staff rules, the student space passes its own. */
export interface BookingFormRules {
  minMinutes: number
  maxMinutes: number
  purposeRequired: boolean
  allowRecurring: boolean
}

export const STAFF_FORM_RULES: BookingFormRules = {
  minMinutes: MIN_BOOKING_MINUTES,
  maxMinutes: MAX_BOOKING_MINUTES,
  purposeRequired: true,
  allowRecurring: true,
}
