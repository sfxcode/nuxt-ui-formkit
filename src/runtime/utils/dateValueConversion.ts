import type { DateValue } from '@internationalized/date'
import { CalendarDate, CalendarDateTime, Time, ZonedDateTime, createCalendar, fromDate, getLocalTimeZone, parseAbsolute, parseDate, parseDateTime, parseZonedDateTime, toCalendarDate, toCalendarDateTime, toZoned } from '@internationalized/date'

export type DateValueType = 'calendar' | 'date' | 'iso'

export interface DateConversionOptions {
  granularity?: 'day' | 'hour' | 'minute' | 'second'
  hideTimeZone?: boolean
  timeZone?: string
}

const ISO_DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/
const ISO_HAS_ZONE = /(?:Z|[+-]\d{2}:\d{2})(?:\[[^\]]+\])?$/

export function isDateValue(value: unknown): value is DateValue {
  return value instanceof CalendarDate || value instanceof CalendarDateTime || value instanceof ZonedDateTime
}

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  if (typeof value !== 'object' || value === null)
    return false
  const prototype = Object.getPrototypeOf(value)
  return prototype === Object.prototype || prototype === null
}

const num = (value: unknown) => typeof value === 'number' ? value : 0

/**
 * Rebuilds a `CalendarDate`/`CalendarDateTime`/`ZonedDateTime`/`Time` that
 * lost its prototype. FormKit copies initial values with `@formkit/utils`'
 * `cloneAny` (`<FormKit :value>`, a repeater's rows, `reset()`), which keeps
 * every field but turns the instance into a plain object - the date inputs
 * then show nothing. Anything that is not such a flattened value is returned
 * as it is; date ranges (`{ start, end }`) and arrays are walked.
 */
export function rehydrateDateValue(value: unknown): unknown {
  if (Array.isArray(value))
    return value.some(isPlainRecord) ? value.map(rehydrateDateValue) : value
  if (!isPlainRecord(value))
    return value
  if ('start' in value || 'end' in value) {
    const start = rehydrateDateValue(value.start)
    const end = rehydrateDateValue(value.end)
    return start === value.start && end === value.end ? value : { ...value, start, end }
  }
  const calendar = isPlainRecord(value.calendar) && typeof value.calendar.identifier === 'string'
    ? value.calendar.identifier
    : undefined
  const hasDate = typeof value.year === 'number' && typeof value.month === 'number' && typeof value.day === 'number'
  const hasTime = typeof value.hour === 'number' && typeof value.minute === 'number'
  try {
    // `createCalendar` falls back to Gregorian for an unknown identifier - never guess one.
    const calendarObject = calendar ? createCalendar(calendar as Parameters<typeof createCalendar>[0]) : undefined
    if (calendar && calendarObject?.identifier === calendar && hasDate) {
      const era = typeof value.era === 'string' ? value.era : 'AD'
      const date = [calendarObject!, era, value.year as number, value.month as number, value.day as number] as const
      if (typeof value.timeZone === 'string' && typeof value.offset === 'number')
        return new ZonedDateTime(...date, value.timeZone, value.offset, num(value.hour), num(value.minute), num(value.second), num(value.millisecond))
      if (hasTime)
        return new CalendarDateTime(...date, num(value.hour), num(value.minute), num(value.second), num(value.millisecond))
      return new CalendarDate(...date)
    }
    // A `Time` has exactly these four fields.
    const keys = Object.keys(value).sort().join()
    if (hasTime && keys === 'hour,millisecond,minute,second')
      return new Time(num(value.hour), num(value.minute), num(value.second), num(value.millisecond))
  }
  catch {
    // Out-of-range fields: not ours to guess.
  }
  return value
}

function isRangeLike(value: unknown): value is { start: unknown, end: unknown } {
  return typeof value === 'object' && value !== null && 'start' in value && 'end' in value
}

/**
 * Converts an external value (JS `Date`, ISO 8601 string, or an already-native
 * `DateValue`) into the `DateValue` that `UInputDate`/`UCalendar` require.
 */
export function toDateValue(value: unknown, options: DateConversionOptions = {}): DateValue | undefined {
  if (value === undefined || value === null || value === '') {
    return undefined
  }
  if (isDateValue(value)) {
    return value
  }

  const timeZone = options.timeZone ?? getLocalTimeZone()
  const withTime = options.granularity != null && options.granularity !== 'day'

  if (value instanceof Date) {
    const zoned = fromDate(value, timeZone)
    if (!withTime) {
      return toCalendarDate(zoned)
    }
    return options.hideTimeZone ? toCalendarDateTime(zoned) : zoned
  }

  if (typeof value === 'string') {
    // The parsers throw on a malformed string; a bad stored value must not break the render.
    try {
      if (ISO_DATE_ONLY.test(value)) {
        const date = parseDate(value)
        if (!withTime)
          return date
        return options.hideTimeZone ? toCalendarDateTime(date) : toZoned(date, timeZone)
      }
      if (!ISO_HAS_ZONE.test(value)) {
        const dateTime = parseDateTime(value)
        return withTime ? dateTime : toCalendarDate(dateTime)
      }
      // `ZonedDateTime.toString()` ends in `[zone]`, which `parseAbsolute` rejects.
      const zoned = value.endsWith(']') ? parseZonedDateTime(value) : parseAbsolute(value, timeZone)
      return withTime ? (options.hideTimeZone ? toCalendarDateTime(zoned) : zoned) : toCalendarDate(zoned)
    }
    catch {
      return undefined
    }
  }

  return undefined
}

/** Same as {@link toDateValue}, but also handles the `{ start, end }` range shape. */
export function toDateValueOrRange(value: unknown, options: DateConversionOptions = {}) {
  if (isRangeLike(value)) {
    return {
      start: toDateValue(value.start, options),
      end: toDateValue(value.end, options),
    }
  }
  return toDateValue(value, options)
}

/** Same as {@link toDateValueOrRange}, but also handles arrays (multiple-selection mode). */
export function toDateValueOrRangeOrArray(value: unknown, options: DateConversionOptions = {}) {
  if (Array.isArray(value)) {
    return value
      .map(item => toDateValue(item, options))
      .filter((item): item is DateValue => item !== undefined)
  }
  return toDateValueOrRange(value, options)
}

/** Converts a `DateValue` emitted by `UInputDate`/`UCalendar` back into the shape the form value should take. */
export function fromDateValue(value: DateValue | undefined, valueType: DateValueType, timeZone?: string): DateValue | Date | string | undefined {
  if (value === undefined || value === null) {
    return undefined
  }
  if (valueType === 'calendar') {
    return value
  }

  const jsDate = value instanceof ZonedDateTime ? value.toDate() : value.toDate(timeZone ?? getLocalTimeZone())
  if (valueType === 'date') {
    return jsDate
  }
  return value.toString()
}

/** Same as {@link fromDateValue}, but also handles the `{ start, end }` range shape. */
export function fromDateValueOrRange(value: unknown, valueType: DateValueType, timeZone?: string) {
  if (isRangeLike(value)) {
    return {
      start: fromDateValue(value.start as DateValue | undefined, valueType, timeZone),
      end: fromDateValue(value.end as DateValue | undefined, valueType, timeZone),
    }
  }
  return fromDateValue(value as DateValue | undefined, valueType, timeZone)
}

/** Same as {@link fromDateValueOrRange}, but also handles arrays (multiple-selection mode). */
export function fromDateValueOrRangeOrArray(value: unknown, valueType: DateValueType, timeZone?: string) {
  if (Array.isArray(value)) {
    return value.map(item => fromDateValue(item as DateValue | undefined, valueType, timeZone))
  }
  return fromDateValueOrRange(value, valueType, timeZone)
}
