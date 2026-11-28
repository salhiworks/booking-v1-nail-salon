import {
  addMinutes,
  format,
  isAfter,
  isBefore,
  isSameDay,
  parse,
  startOfDay,
} from 'date-fns';
import type {
  Appointment,
  BlockedDate,
  BusinessHour,
  BusinessSettings,
  Service,
  TimeSlot,
} from '../types';
import { businessNow } from './businessTime';

/** Combine a JS Date (the day) with a "HH:mm:ss" time string into a real Date. */
export function combineDateAndTime(date: Date, time: string): Date {
  const day = startOfDay(date);
  const [h, m, s] = time.split(':').map((n) => parseInt(n, 10));
  const result = new Date(day);
  result.setHours(h || 0, m || 0, s || 0, 0);
  return result;
}

/** Convert a Date to Supabase-friendly YYYY-MM-DD string (in local time). */
export function toDateString(date: Date): string {
  return format(date, 'yyyy-MM-dd');
}

/** Convert a Date to Supabase-friendly HH:mm:ss string. */
export function toTimeString(date: Date): string {
  return format(date, 'HH:mm:ss');
}

/** Format a time slot label like "10:30 AM". */
export function formatSlotLabel(date: Date): string {
  return format(date, 'h:mm a');
}

/** Parse a "HH:mm:ss" time string to a Date (today). Useful for sort/comparison only. */
export function parseTimeOnly(time: string): Date {
  return parse(time, 'HH:mm:ss', new Date());
}

interface GenerateSlotsArgs {
  selectedDate: Date;
  service: Service;
  businessHours: BusinessHour[];
  blockedDates: BlockedDate[];
  appointments: (Pick<Appointment, 'appointment_date' | 'start_time' | 'end_time'> & { status?: string })[];
  settings: Pick<BusinessSettings, 'slot_interval_minutes' | 'booking_notice_hours'>;
  /** The business time zone (see resolveTimeZone). */
  timeZone: string;
  now?: Date;
}

/**
 * Build a list of available time slots for the chosen date and service.
 * - Respects business hours, blocked dates, booking notice, slot interval.
 * - Removes slots overlapping with non-cancelled appointments.
 */
export function generateAvailableSlots({
  selectedDate,
  service,
  businessHours,
  blockedDates,
  appointments,
  settings,
  timeZone,
  now = businessNow(timeZone),
}: GenerateSlotsArgs): TimeSlot[] {
  if (!service || !selectedDate || isNaN(selectedDate.getTime())) return [];

  const dayDate = startOfDay(selectedDate);
  const dateStr = toDateString(dayDate);

  // Blocked date check
  if (blockedDates.some((b) => b.blocked_date === dateStr)) return [];

  // Business hours for this weekday
  const weekday = dayDate.getDay();
  const hours = businessHours.find((h) => h.weekday === weekday);
  if (!hours || !hours.is_open) return [];

  const dayStart = combineDateAndTime(dayDate, hours.start_time);
  const dayEnd = combineDateAndTime(dayDate, hours.end_time);

  if (!isAfter(dayEnd, dayStart)) return [];

  const interval = Math.max(5, settings.slot_interval_minutes || 15);
  const noticeHours = Math.max(0, settings.booking_notice_hours || 0);
  const earliestAllowed = addMinutes(now, noticeHours * 60);

  // Existing non-cancelled appointments on this day
  const dayAppointments = appointments.filter(
    (a) => a.appointment_date === dateStr && a.status !== 'cancelled'
  );

  const slots: TimeSlot[] = [];
  let cursor = new Date(dayStart);

  while (true) {
    const slotStart = new Date(cursor);
    const slotEnd = addMinutes(slotStart, service.duration_minutes);

    if (isAfter(slotEnd, dayEnd)) break;

    // Respect booking notice (no slot can start before earliestAllowed)
    if (isBefore(slotStart, earliestAllowed)) {
      cursor = addMinutes(cursor, interval);
      continue;
    }

    // Overlap check: new_start < existing_end AND new_end > existing_start
    const overlaps = dayAppointments.some((appt) => {
      const exStart = combineDateAndTime(dayDate, appt.start_time);
      const exEnd = combineDateAndTime(dayDate, appt.end_time);
      return slotStart < exEnd && slotEnd > exStart;
    });

    if (!overlaps) {
      slots.push({
        start: slotStart,
        end: slotEnd,
        label: formatSlotLabel(slotStart),
      });
    }

    cursor = addMinutes(cursor, interval);
  }

  return slots;
}

/** Returns true if the given Date is on the same calendar day as `other`. */
export function sameDay(a: Date, b: Date): boolean {
  return isSameDay(a, b);
}
