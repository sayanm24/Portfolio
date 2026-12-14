import { booking } from "@/data/booking";
import { site } from "@/data/site";

export const BOOKING_EVENT = "booking:open";

/** Opens the scheduler dialog from anywhere on the page. */
export function openBooking() {
  window.dispatchEvent(new Event(BOOKING_EVENT));
}

/* ── Date keys ("YYYY-MM-DD") — calendar maths on plain dates, independent of time zone ── */

const DAY = 86_400_000;

export function keyToUTC(key: string) {
  const [y, m, d] = key.split("-").map(Number);
  return Date.UTC(y, m - 1, d);
}
export function utcToKey(ms: number) {
  return new Date(ms).toISOString().slice(0, 10);
}
export function addDays(key: string, n: number) {
  return utcToKey(keyToUTC(key) + n * DAY);
}
/** 0 = Sunday */
export function weekday(key: string) {
  return new Date(keyToUTC(key)).getUTCDay();
}

/** Date key of an instant as seen in `timeZone`. */
export function keyInZone(ms: number, timeZone: string) {
  return new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).format(ms);
}

/** Legacy IANA names some browsers still report. */
const CITY_ALIASES: Record<string, string> = { Calcutta: "Kolkata", Saigon: "Ho Chi Minh", Katmandu: "Kathmandu", Rangoon: "Yangon" };

/** e.g. "(GMT+05:30) India Standard Time - Kolkata" */
export function zoneLabel(timeZone: string, at = Date.now()) {
  const part = (style: "longOffset" | "long") =>
    new Intl.DateTimeFormat("en-US", { timeZone, timeZoneName: style }).formatToParts(at).find((p) => p.type === "timeZoneName")?.value ?? "";
  const offset = part("longOffset");
  const name = part("long");
  const raw = timeZone.split("/").pop()?.replace(/_/g, " ") ?? timeZone;
  const city = CITY_ALIASES[raw] ?? raw;
  return `(${offset === "GMT" ? "GMT+00:00" : offset}) ${name && !name.startsWith("GMT") ? `${name} - ` : ""}${city}`;
}

/* ── Slots ── */

export type Slot = { start: number; end: number };

const toMin = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
};

/** Every bookable slot from now until `daysAhead`, as absolute instants. */
export function generateSlots(now = Date.now()): Slot[] {
  const { hostUtcOffsetMin: off, durationMin, stepMin, daysAhead, minNoticeHours, weekly, blockedDates } = booking;
  const earliest = now + minNoticeHours * 3_600_000;
  const todayHost = utcToKey(now + off * 60_000);
  const slots: Slot[] = [];

  for (let i = 0; i <= daysAhead; i++) {
    const key = addDays(todayHost, i);
    if (blockedDates.includes(key)) continue;
    const midnightUTC = keyToUTC(key) - off * 60_000; // host midnight as an instant
    for (const [from, to] of weekly[weekday(key)] ?? []) {
      for (let t = toMin(from); t + durationMin <= toMin(to); t += stepMin) {
        const start = midnightUTC + t * 60_000;
        if (start >= earliest) slots.push({ start, end: start + durationMin * 60_000 });
      }
    }
  }
  return slots;
}

/* ── Calendar hand-off ── */

const gcalStamp = (ms: number) => new Date(ms).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");

export function eventText(guest: string, note: string) {
  return {
    title: `${booking.title}: ${guest} × ${site.name}`,
    details: `${booking.durationMin}-minute call booked from ${site.name}'s portfolio.${note ? `\n\nAgenda: ${note}` : ""}\n\n${site.name} will confirm by email with a Google Meet link.`,
  };
}

/** Google Calendar "create event" link with Sayan as a guest, so saving it sends him an invite. */
export function googleCalendarUrl(slot: Slot, guest: string, note: string) {
  const { title, details } = eventText(guest, note);
  const q = new URLSearchParams({
    action: "TEMPLATE",
    text: title,
    dates: `${gcalStamp(slot.start)}/${gcalStamp(slot.end)}`,
    details,
    add: site.email,
  });
  return `https://calendar.google.com/calendar/render?${q}`;
}

export function icsFile(slot: Slot, guest: string, note: string) {
  const { title, details } = eventText(guest, note);
  const esc = (s: string) => s.replace(/[\\;,]/g, (c) => `\\${c}`).replace(/\n/g, "\\n");
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//sayan-portfolio//booking//EN",
    "BEGIN:VEVENT",
    `UID:${slot.start}-${Math.random().toString(36).slice(2)}@sayan-portfolio`,
    `DTSTAMP:${gcalStamp(Date.now())}`,
    `DTSTART:${gcalStamp(slot.start)}`,
    `DTEND:${gcalStamp(slot.end)}`,
    `SUMMARY:${esc(title)}`,
    `DESCRIPTION:${esc(details)}`,
    `ORGANIZER;CN=${esc(site.name)}:mailto:${site.email}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}
