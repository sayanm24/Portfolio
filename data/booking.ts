/**
 * BOOKING — the "Let's talk" scheduler.
 *
 * TODO(Sayan): these hours are placeholders. Set the times you're actually free.
 * All times are India Standard Time (IST, UTC+05:30), 24-hour "HH:MM". Each window lists
 * when calls may start and must end; slots are generated inside it every `stepMin` minutes.
 * Visitors see the slots converted to their own time zone.
 *
 * There is no live calendar behind this, so a booking is a *request*: it reaches you through
 * NEXT_PUBLIC_FORM_ENDPOINT (or the visitor's email app as a fallback) and you confirm it by
 * email with a Meet link.
 */

type Window = [start: string, end: string];

export const booking = {
  title: "Intro call",
  durationMin: 30,
  /** Minutes between slot starts (30-minute call + 15-minute buffer). */
  stepMin: 45,
  hostTimeZoneLabel: "India Standard Time (GMT+05:30)",
  /** IST has no daylight saving, so a fixed offset is exact. */
  hostUtcOffsetMin: 330,
  /** 0 = Sunday … 6 = Saturday. Leave a day's array empty to take no calls that day. */
  weekly: {
    0: [],
    1: [["17:00", "21:00"]],
    2: [["17:00", "21:00"]],
    3: [],
    4: [["17:00", "21:00"]],
    5: [["17:00", "21:00"]],
    6: [
      ["11:00", "13:00"],
      ["15:00", "18:00"],
    ],
  } satisfies Record<number, Window[]> as Record<number, Window[]>,
  /** How far ahead visitors can book. */
  daysAhead: 28,
  /** No bookings sooner than this. */
  minNoticeHours: 12,
  /** IST dates you're unavailable, e.g. "2026-12-25". */
  blockedDates: [] as string[],
  description:
    "A short call about an internship, a project or an idea. Tell me what you're working on and we'll figure out whether I'm the right person to help.",
};
