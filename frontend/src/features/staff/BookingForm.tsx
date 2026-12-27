import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { CalendarCheck2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { Link } from 'react-router-dom'
import { z } from 'zod'
import { createBooking, createRecurringBooking } from '../../api/bookingsApi'
import { parseApiError } from '../../api/errors'
import { Alert } from '../../components/ui/Alert'
import { Button } from '../../components/ui/Button'
import { buttonStyles } from '../../components/ui/buttonStyles'
import { SelectField } from '../../components/ui/SelectField'
import { TextField } from '../../components/ui/TextField'
import type { TranslationKey } from '../../i18n/en'
import { useI18n } from '../../i18n/useI18n'
import { apiMessageKey } from '../../lib/apiMessage'
import { formatDuration } from '../../lib/format'
import { addDays, formatDate, formatTime, minutesBetween, toDateInput, toInstant } from '../../lib/dates'
import type { Booking, RecurringBookingResult, Room } from '../../types/booking'
import { AvailabilityPanel } from './AvailabilityPanel'
import { MAX_BOOKING_MINUTES, MAX_WEEKS, STAFF_FORM_RULES } from './bookingFormRules'
import type { BookingFormRules } from './bookingFormRules'



const buildSchema = (rules: BookingFormRules) =>
  z
  .object({
    roomId: z.string().min(1, 'validation.roomRequired'),
    date: z.string().min(1, 'validation.required'),
    startTime: z.string().min(1, 'validation.required'),
    endTime: z.string().min(1, 'validation.required'),
    purpose: rules.purposeRequired
      ? z.string().trim().min(1, 'validation.required').max(255, 'validation.tooLong')
      : z.string().trim().max(255, 'validation.tooLong'),
    repeat: z.boolean(),
    weeks: z.string(),
  })
  .superRefine((values, ctx) => {
    if (values.date && values.date < toDateInput(new Date())) {
      ctx.addIssue({ code: 'custom', path: ['date'], message: 'validation.datePast' })
    }
    if (values.startTime && values.endTime) {
      const minutes = minutesBetween(values.startTime, values.endTime)
      if (minutes <= 0) {
        ctx.addIssue({ code: 'custom', path: ['endTime'], message: 'validation.endAfterStart' })
      } else if (minutes < rules.minMinutes) {
        ctx.addIssue({ code: 'custom', path: ['endTime'], message: 'validation.minMinutes' })
      } else if (minutes > rules.maxMinutes) {
        ctx.addIssue({
          code: 'custom',
          path: ['endTime'],
          message: rules.maxMinutes === MAX_BOOKING_MINUTES ? 'validation.maxHours' : 'validation.maxDuration',
        })
      }
    }
    if (values.repeat) {
      const weeks = Number(values.weeks)
      if (!Number.isInteger(weeks) || weeks < 1 || weeks > MAX_WEEKS) {
        ctx.addIssue({ code: 'custom', path: ['weeks'], message: 'validation.weeks' })
      }
    }
  })

type BookingFormValues = z.infer<ReturnType<typeof buildSchema>>

type Outcome = { kind: 'single'; booking: Booking } | { kind: 'series'; result: RecurringBookingResult }

interface BookingFormProps {
  rooms: Room[]
  initialRoomId?: number
  rules?: BookingFormRules
  /** Hides the room selector (the room is imposed by the page). */
  lockRoom?: boolean
  /** Date preselected in the form (yyyy-MM-dd). */
  initialDate?: string
  /** Times preselected in the form (HH:mm). */
  initialTimes?: { start: string; end: string }
  /** Where the confirmation screen sends the user. */
  bookingsPath?: string
}

export function BookingForm({
  rooms,
  initialRoomId,
  rules = STAFF_FORM_RULES,
  lockRoom = false,
  initialDate,
  initialTimes,
  bookingsPath = '/app/staff/bookings',
}: BookingFormProps) {
  const { t, language } = useI18n()
  const schema = useMemo(() => buildSchema(rules), [rules])
  const maxLabel = formatDuration(rules.maxMinutes)
  const queryClient = useQueryClient()
  const [outcome, setOutcome] = useState<Outcome | null>(null)
  const [formError, setFormError] = useState<TranslationKey | null>(null)

  const {
    register,
    handleSubmit,
    control,
    setError,
    reset,
    formState: { errors },
  } = useForm<BookingFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      roomId: initialRoomId ? String(initialRoomId) : '',
      date: initialDate ?? toDateInput(addDays(new Date(), 1)),
      startTime: initialTimes?.start ?? '10:00',
      endTime: initialTimes?.end ?? '12:00',
      purpose: '',
      repeat: false,
      weeks: '4',
    },
  })

  const [roomId, date, startTime, endTime, repeat] = useWatch({
    control,
    name: ['roomId', 'date', 'startTime', 'endTime', 'repeat'],
  })

  const mutation = useMutation({
    mutationFn: async (values: BookingFormValues): Promise<Outcome> => {
      const payload = {
        roomId: Number(values.roomId),
        startTime: toInstant(values.date, values.startTime),
        endTime: toInstant(values.date, values.endTime),
        purpose: values.purpose.trim(),
      }
      if (rules.allowRecurring && values.repeat) {
        return { kind: 'series', result: await createRecurringBooking({ ...payload, weeks: Number(values.weeks) }) }
      }
      return { kind: 'single', booking: await createBooking(payload) }
    },
  })

  const message = (key?: string) => (key ? t(key as TranslationKey) : undefined)

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null)
    try {
      const result = await mutation.mutateAsync(values)
      setOutcome(result)
      await queryClient.invalidateQueries({ queryKey: ['bookings'] })
      await queryClient.invalidateQueries({ queryKey: ['availability'] })
      await queryClient.invalidateQueries({ queryKey: ['schedule'] })
    } catch (error) {
      const { code } = parseApiError(error)
      if (code === 'PURPOSE_REQUIRED') {
        setError('purpose', { message: 'validation.required' })
      } else {
        setFormError(apiMessageKey(error))
      }
    }
  })

  if (outcome) {
    const created = outcome.kind === 'single' ? [outcome.booking] : outcome.result.created
    const skipped = outcome.kind === 'series' ? outcome.result.skipped : []
    return (
      <div className="space-y-5 rounded-2xl bg-white p-6 shadow-soft sm:p-8">
        <Alert tone="success">{outcome.kind === 'single' ? t('book.success') : t('book.success.series')}</Alert>
        <ul className="space-y-2 text-sm text-navy-900">
          {created.map((booking) => (
            <li key={booking.id} className="rounded-lg bg-primary-50 px-4 py-2">
              <span className="font-semibold">{booking.roomName}</span> - {formatDate(booking.startTime, language)},{' '}
              {formatTime(booking.startTime, language)} - {formatTime(booking.endTime, language)}
            </li>
          ))}
        </ul>
        {skipped.length > 0 && (
          <div>
            <Alert tone="info">{t('book.skipped')}</Alert>
            <ul className="mt-3 space-y-1 text-sm text-slate-600">
              {skipped.map((slot) => (
                <li key={slot.startTime}>
                  {formatDate(slot.startTime, language)}, {formatTime(slot.startTime, language)} - {formatTime(slot.endTime, language)}
                </li>
              ))}
            </ul>
          </div>
        )}
        <div className="flex flex-wrap gap-3">
          <Link to={bookingsPath} className={buttonStyles('primary')}>
            {t('book.viewBookings')}
          </Link>
          <Button
            variant="outline"
            onClick={() => {
              setOutcome(null)
              reset()
            }}
          >
            {t('book.another')}
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1.1fr_1fr]">
      <form onSubmit={onSubmit} noValidate className="space-y-5 rounded-2xl bg-white p-6 shadow-soft sm:p-8">
        {formError && <Alert tone="error">{t(formError)}</Alert>}

        {lockRoom ? (
          <input type="hidden" {...register('roomId')} />
        ) : (
          <SelectField label={t('book.room')} error={message(errors.roomId?.message)} {...register('roomId')}>
            <option value="">{t('book.roomPlaceholder')}</option>
            {rooms.map((room) => (
              <option key={room.id} value={room.id}>
                {room.name} - {room.building} ({room.capacity})
              </option>
            ))}
          </SelectField>
        )}

        <p className="text-xs text-slate-500">{t('book.limits').replace('{max}', maxLabel)}</p>

        <TextField label={t('book.date')} type="date" min={toDateInput(new Date())} error={message(errors.date?.message)} {...register('date')} />

        <div className="grid gap-5 sm:grid-cols-2">
          <TextField label={t('book.start')} type="time" step={900} error={message(errors.startTime?.message)} {...register('startTime')} />
          <TextField label={t('book.end')} type="time" step={900} error={message(errors.endTime?.message)} {...register('endTime')} />
        </div>

        <TextField
          label={rules.purposeRequired ? t('book.purpose') : t('book.purposeOptional')}
          placeholder={t('book.purposePlaceholder')}
          error={message(errors.purpose?.message)}
          {...register('purpose')}
        />

        {rules.allowRecurring && (
        <div className="rounded-xl bg-navy-50 p-4">
          <label className="flex cursor-pointer items-center gap-3 text-sm font-medium text-navy-900">
            <input type="checkbox" className="h-4 w-4 rounded border-slate-300 accent-primary-600" {...register('repeat')} />
            {t('book.repeat')}
          </label>
          {repeat && (
            <div className="mt-4 max-w-xs">
              <TextField
                label={t('book.weeks')}
                type="number"
                min={1}
                max={MAX_WEEKS}
                hint={t('book.weeksHint')}
                error={message(errors.weeks?.message)}
                {...register('weeks')}
              />
            </div>
          )}
        </div>
        )}

        <Button type="submit" size="lg" className="w-full" disabled={mutation.isPending}>
          <CalendarCheck2 className="h-4 w-4" aria-hidden="true" />
          {mutation.isPending ? t('book.submitting') : t('book.submit')}
        </Button>
      </form>

      <aside className="h-fit rounded-2xl bg-white p-6 shadow-soft sm:p-8" aria-live="polite">
        <AvailabilityPanel roomId={roomId} date={date} startTime={startTime} endTime={endTime} />
      </aside>
    </div>
  )
}
