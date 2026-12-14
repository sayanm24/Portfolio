"use client";

import { useCallback, useEffect, useId, useMemo, useRef, useState, type FormEvent, type ReactNode } from "react";
import { AlertCircle, CalendarPlus, CheckCircle, ChevronLeft, ChevronRight, Clock, Download, Spinner, Video, Close } from "@/components/ui/icons";
import { booking } from "@/data/booking";
import { site } from "@/data/site";
import { Avatar } from "@/components/ui/Avatar";
import {
  BOOKING_EVENT,
  addDays,
  generateSlots,
  googleCalendarUrl,
  icsFile,
  keyInZone,
  keyToUTC,
  weekday,
  zoneLabel,
  type Slot,
} from "@/lib/booking";

const ENDPOINT = process.env.NEXT_PUBLIC_FORM_ENDPOINT;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

type Data = { tz: string; today: string; byDay: Map<string, Slot[]>; firstDay: string | null; lastDay: string | null };
type Fields = { first: string; last: string; email: string; note: string };
type Status = "idle" | "sending" | "error" | "sent" | "mailto";

/* Formatting helpers. Date keys are formatted in UTC so the calendar day never shifts. */
const fmtKey = (key: string, opts: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat(undefined, { ...opts, timeZone: "UTC" }).format(keyToUTC(key));
const fmtTime = (ms: number, tz: string) =>
  new Intl.DateTimeFormat(undefined, { timeZone: tz, hour: "numeric", minute: "2-digit" })
    .format(ms)
    .replace(/\s/g, "")
    .toLowerCase();
const monthStart = (key: string) => `${key.slice(0, 8)}01`;
const shiftMonth = (key: string, n: number) => {
  const d = new Date(keyToUTC(key));
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + n, 1)).toISOString().slice(0, 10);
};

/**
 * "Let's talk" scheduler: month picker + week of time slots, then a contact step.
 * Opened by `openBooking()` (lib/booking) or the #book hash. Slots come from data/booking.ts.
 */
export function BookingDialog() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const formDialogRef = useRef<HTMLDialogElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const uid = useId();

  const [data, setData] = useState<Data | null>(null);
  const [selected, setSelected] = useState("");
  const [weekStart, setWeekStart] = useState("");
  const [month, setMonth] = useState("");
  const [chosen, setChosen] = useState<Slot | null>(null);
  const [fields, setFields] = useState<Fields>({ first: "", last: "", email: "", note: "" });
  const [touched, setTouched] = useState(false);
  const [status, setStatus] = useState<Status>("idle");

  const open = useCallback(() => {
    const dialog = dialogRef.current;
    if (!dialog || dialog.open) return;
    // Slots depend on the current time and the visitor's zone, so they're built on open (never during SSR).
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
    const byDay = new Map<string, Slot[]>();
    for (const s of generateSlots()) {
      const k = keyInZone(s.start, tz);
      byDay.set(k, [...(byDay.get(k) ?? []), s]);
    }
    const days = [...byDay.keys()];
    const today = keyInZone(Date.now(), tz);
    const first = days[0] ?? today;
    setData({ tz, today, byDay, firstDay: days[0] ?? null, lastDay: days.at(-1) ?? null });
    setSelected(first);
    setWeekStart(first);
    setMonth(monthStart(first));
    returnFocus.current = document.activeElement as HTMLElement | null;
    dialog.showModal();
  }, []);

  useEffect(() => {
    const fromHash = () => window.location.hash === "#book" && open();
    fromHash();
    window.addEventListener(BOOKING_EVENT, open);
    window.addEventListener("hashchange", fromHash);
    return () => {
      window.removeEventListener(BOOKING_EVENT, open);
      window.removeEventListener("hashchange", fromHash);
    };
  }, [open]);

  const onDialogClose = () => {
    if (window.location.hash === "#book") history.replaceState(null, "", window.location.pathname + window.location.search);
    returnFocus.current?.focus();
  };

  const pickDay = (key: string) => {
    setSelected(key);
    setWeekStart(key);
    setMonth(monthStart(key));
  };

  const pickSlot = (slot: Slot) => {
    setChosen(slot);
    setStatus("idle");
    setTouched(false);
    formDialogRef.current?.showModal();
  };

  /* ── Contact step ── */
  const errors = {
    first: fields.first.trim() ? "" : "Please enter your first name.",
    email: EMAIL_RE.test(fields.email.trim()) ? "" : "Please enter a valid email address.",
  };
  const guestName = `${fields.first.trim()} ${fields.last.trim()}`.trim();

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!chosen || !data) return;
    setTouched(true);
    if (errors.first || errors.email) {
      e.currentTarget.querySelector<HTMLElement>(`[name="${errors.first ? "first" : "email"}"]`)?.focus();
      return;
    }
    if (e.currentTarget.querySelector<HTMLInputElement>('[name="_gotcha"]')?.value) return;

    const hostTime = new Intl.DateTimeFormat("en-IN", {
      timeZone: "Asia/Kolkata",
      dateStyle: "full",
      timeStyle: "short",
    }).format(chosen.start);
    const guestTime = `${new Intl.DateTimeFormat("en-GB", { timeZone: data.tz, dateStyle: "full", timeStyle: "short" }).format(chosen.start)} (${data.tz})`;
    const subject = `Call request: ${hostTime} IST`;
    const message = [
      `${guestName} would like a ${booking.durationMin}-minute ${booking.title.toLowerCase()}.`,
      `Time (IST): ${hostTime}`,
      `Their time: ${guestTime}`,
      fields.note.trim() ? `Topic: ${fields.note.trim()}` : "",
    ]
      .filter(Boolean)
      .join("\n");

    if (!ENDPOINT) {
      window.location.assign(`mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(`${message}\n\n— ${guestName} (${fields.email.trim()})`)}`);
      setStatus("mailto");
      return;
    }
    setStatus("sending");
    try {
      const res = await fetch(ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          name: guestName,
          email: fields.email.trim(),
          subject,
          message,
          slotStartUTC: new Date(chosen.start).toISOString(),
          _replyto: fields.email.trim(),
        }),
      });
      if (!res.ok) throw new Error(String(res.status));
      setStatus("sent");
    } catch {
      setStatus("error");
    }
  };

  const downloadIcs = () => {
    if (!chosen) return;
    const url = URL.createObjectURL(new Blob([icsFile(chosen, guestName, fields.note.trim())], { type: "text/calendar" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: "call-with-sayan.ics" });
    a.click();
    URL.revokeObjectURL(url);
  };

  const finish = () => {
    formDialogRef.current?.close();
    dialogRef.current?.close();
    setFields({ first: "", last: "", email: "", note: "" });
    setChosen(null);
    setStatus("idle");
  };

  const done = status === "sent" || status === "mailto";

  return (
    <>
      <dialog
        ref={dialogRef}
        aria-labelledby={`${uid}-title`}
        onClose={onDialogClose}
        onClick={(e) => {
          if (e.target === dialogRef.current) dialogRef.current?.close();
        }}
        className="m-auto max-h-[94svh] w-[min(96vw,78rem)] max-w-none overflow-y-auto overscroll-contain rounded-[1.6rem] border border-line bg-ink-2 p-0 text-cream backdrop:bg-transparent"
      >
        {data ? (
          <div className="p-5 sm:p-9">
            {/* Event summary */}
            <header className="grid gap-6 lg:grid-cols-[17rem_1fr] lg:gap-10">
              <div className="flex items-center gap-4">
                <Avatar size={52} className="rounded-full ring-1 ring-line-strong" />
                <div>
                  <p className="text-lg font-semibold text-cream">{site.name}</p>
                  <p className="text-sm text-muted">{site.availability}</p>
                </div>
              </div>
              <div className="pr-12">
                <h2 id={`${uid}-title`} className="font-display text-[clamp(2rem,4vw,2.75rem)] uppercase leading-none text-paper">
                  {booking.title} · {booking.durationMin} min
                </h2>
                <div className="mt-5 grid gap-5 md:grid-cols-[auto_1fr] md:gap-10">
                  <ul className="space-y-2.5 text-sm text-cream/90">
                    <li className="flex items-center gap-3">
                      <Clock className="h-4 w-4 text-beige" aria-hidden="true" /> {booking.durationMin}-minute call
                    </li>
                    <li className="flex items-start gap-3">
                      <Video className="mt-0.5 h-4 w-4 text-beige" aria-hidden="true" />
                      <span>
                        Google Meet link sent
                        <br className="hidden md:block" /> once I confirm
                      </span>
                    </li>
                  </ul>
                  <p className="max-w-xl text-sm leading-relaxed text-muted">{booking.description}</p>
                </div>
              </div>
            </header>
            <form method="dialog" className="absolute right-4 top-4 sm:right-6 sm:top-6">
              <button
                type="submit"
                autoFocus
                className="grid h-11 w-11 place-items-center rounded-full border border-line-strong text-cream transition-colors hover:bg-cream hover:text-ink"
              >
                <Close className="h-5 w-5" aria-hidden="true" />
                <span className="sr-only">Close scheduler</span>
              </button>
            </form>

            {/* Picker */}
            <section aria-labelledby={`${uid}-pick`} className="mt-8 rounded-[1.25rem] border border-line bg-ink p-5 sm:p-8">
              <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
                <h3 id={`${uid}-pick`} className="text-lg font-medium text-cream">
                  Select an appointment time
                </h3>
                <p className="text-sm text-muted">{zoneLabel(data.tz)}</p>
              </div>

              {data.firstDay ? (
                <div className="mt-8 grid gap-10 lg:grid-cols-[17rem_1fr]">
                  <MonthPicker data={data} month={month} setMonth={setMonth} selected={selected} onPick={pickDay} />
                  <WeekGrid
                    data={data}
                    weekStart={weekStart}
                    selected={selected}
                    onPickDay={pickDay}
                    onShift={(n) => {
                      const next = addDays(weekStart, n);
                      pickDay(next < data.today ? data.today : next);
                    }}
                    onPickSlot={pickSlot}
                  />
                </div>
              ) : (
                <p className="mt-8 text-muted">
                  No open slots right now. Email me at{" "}
                  <a className="text-beige underline underline-offset-4" href={`mailto:${site.email}`}>
                    {site.email}
                  </a>{" "}
                  instead.
                </p>
              )}
            </section>
          </div>
        ) : null}
      </dialog>

      {/* Contact step: a second modal stacked on top, like the reference */}
      <dialog
        ref={formDialogRef}
        aria-labelledby={`${uid}-form-title`}
        onClick={(e) => {
          if (e.target === formDialogRef.current && status !== "sending") formDialogRef.current?.close();
        }}
        className="m-auto max-h-[94svh] w-[min(94vw,36rem)] max-w-none overflow-y-auto rounded-[1.6rem] border border-line-strong bg-ink-2 p-0 text-cream backdrop:bg-transparent"
      >
        {chosen && data ? (
          <div className="p-6 sm:p-10">
            <h3 id={`${uid}-form-title`} className="font-display text-3xl uppercase leading-none text-paper">
              {done ? (status === "sent" ? "Request sent" : "Almost there") : `${booking.title} · ${booking.durationMin} min`}
            </h3>
            <p className="mt-3 text-[0.95rem] text-cream">
              {fmtKey(keyInZone(chosen.start, data.tz), { weekday: "long", day: "numeric", month: "long" })} ·{" "}
              {fmtTime(chosen.start, data.tz)} – {fmtTime(chosen.end, data.tz)}
            </p>
            <p className="text-sm text-muted">{zoneLabel(data.tz, chosen.start)}</p>

            {done ? (
              <div className="mt-7">
                <p className="flex gap-3 rounded-xl border border-line bg-ink p-4 text-sm leading-relaxed text-cream/90">
                  <CheckCircle className="mt-0.5 h-5 w-5 shrink-0 text-beige" aria-hidden="true" />
                  {status === "sent"
                    ? `Thanks, ${fields.first.trim()}! I'll confirm by email at ${fields.email.trim()} and send a Google Meet link.`
                    : "Your email app should have opened with the request filled in. Send it and I'll confirm with a Google Meet link."}
                </p>
                <p className="mt-6 label text-[0.64rem] text-beige">Save it to your calendar</p>
                <div className="mt-3 flex flex-wrap gap-3">
                  <a
                    href={googleCalendarUrl(chosen, guestName, fields.note.trim())}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border border-line-strong px-5 py-2.5 text-sm text-cream transition-colors hover:bg-cream hover:text-ink"
                  >
                    <CalendarPlus className="h-4 w-4" aria-hidden="true" /> Google Calendar
                  </a>
                  <button
                    type="button"
                    onClick={downloadIcs}
                    className="inline-flex items-center gap-2 rounded-full border border-line-strong px-5 py-2.5 text-sm text-cream transition-colors hover:bg-cream hover:text-ink"
                  >
                    <Download className="h-4 w-4" aria-hidden="true" /> .ics file
                  </button>
                </div>
                <div className="mt-8 flex justify-end">
                  <button
                    type="button"
                    autoFocus
                    onClick={finish}
                    className="rounded-full bg-accent px-7 py-3 text-[0.8rem] font-semibold uppercase tracking-[0.16em] text-cream transition-colors hover:bg-cream hover:text-ink"
                  >
                    Done
                  </button>
                </div>
              </div>
            ) : (
              <form noValidate onSubmit={submit} className="mt-7 border-t border-line pt-7">
                <p className="flex items-center gap-2.5 text-sm text-muted">
                  <Video className="h-4 w-4 text-beige" aria-hidden="true" /> Google Meet link sent once I confirm
                </p>
                <div className="mt-6 grid gap-5 sm:grid-cols-2">
                  <Field
                    uid={uid}
                    name="first"
                    label="First name"
                    value={fields.first}
                    error={touched ? errors.first : ""}
                    onChange={(v) => setFields((f) => ({ ...f, first: v }))}
                    autoComplete="given-name"
                    autoFocus
                  />
                  <Field
                    uid={uid}
                    name="last"
                    label="Surname"
                    optional
                    value={fields.last}
                    onChange={(v) => setFields((f) => ({ ...f, last: v }))}
                    autoComplete="family-name"
                  />
                  <div className="sm:col-span-2">
                    <Field
                      uid={uid}
                      name="email"
                      label="Email address"
                      type="email"
                      value={fields.email}
                      error={touched ? errors.email : ""}
                      onChange={(v) => setFields((f) => ({ ...f, email: v }))}
                      autoComplete="email"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <Field
                      uid={uid}
                      name="note"
                      label="What would you like to talk about?"
                      optional
                      textarea
                      value={fields.note}
                      onChange={(v) => setFields((f) => ({ ...f, note: v }))}
                    />
                  </div>
                </div>
                <input type="text" name="_gotcha" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />

                {status === "error" ? (
                  <p role="alert" className="mt-5 flex items-center gap-2 text-sm text-accent-ink">
                    <AlertCircle className="h-4 w-4" aria-hidden="true" /> Couldn&apos;t send that. Please try again, or email{" "}
                    {site.email}.
                  </p>
                ) : null}

                <div className="mt-8 flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => formDialogRef.current?.close()}
                    className="rounded-full px-5 py-3 text-sm font-medium text-beige transition-colors hover:text-cream"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={status === "sending"}
                    className="inline-flex items-center gap-2 rounded-full bg-accent px-7 py-3 text-[0.8rem] font-semibold uppercase tracking-[0.16em] text-cream transition-colors hover:bg-cream hover:text-ink disabled:cursor-wait disabled:opacity-70"
                  >
                    {status === "sending" ? <Spinner className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
                    Book
                  </button>
                </div>
              </form>
            )}
          </div>
        ) : null}
      </dialog>
    </>
  );
}

/* ── Month mini-calendar ── */

function MonthPicker({
  data,
  month,
  setMonth,
  selected,
  onPick,
}: {
  data: Data;
  month: string;
  setMonth: (m: string) => void;
  selected: string;
  onPick: (k: string) => void;
}) {
  const gridStart = addDays(month, -weekday(month));
  const cells = Array.from({ length: 42 }, (_, i) => addDays(gridStart, i));
  const canPrev = month > monthStart(data.today);
  const canNext = !!data.lastDay && shiftMonth(month, 1) <= data.lastDay;
  const heads = Array.from({ length: 7 }, (_, i) => fmtKey(addDays(gridStart, i), { weekday: "narrow" }));

  return (
    <div>
      <div className="flex items-center justify-between">
        <p className="font-medium text-cream" aria-live="polite">
          {fmtKey(month, { month: "long", year: "numeric" })}
        </p>
        <div className="flex gap-1">
          <IconButton label="Previous month" disabled={!canPrev} onClick={() => setMonth(shiftMonth(month, -1))}>
            <ChevronLeft className="h-4 w-4" />
          </IconButton>
          <IconButton label="Next month" disabled={!canNext} onClick={() => setMonth(shiftMonth(month, 1))}>
            <ChevronRight className="h-4 w-4" />
          </IconButton>
        </div>
      </div>
      <div className="mt-4 grid grid-cols-7 gap-y-1.5 text-center">
        {heads.map((h, i) => (
          <span key={i} className="pb-2 text-[0.7rem] font-semibold text-muted" aria-hidden="true">
            {h}
          </span>
        ))}
        {cells.map((k) => {
          const has = data.byDay.has(k);
          const isSel = k === selected;
          const out = k.slice(0, 7) !== month.slice(0, 7);
          return (
            <span key={k} className="grid place-items-center">
              <button
                type="button"
                disabled={!has}
                onClick={() => onPick(k)}
                aria-pressed={isSel}
                aria-label={fmtKey(k, { weekday: "long", day: "numeric", month: "long" }) + (has ? "" : ", unavailable")}
                className={`grid h-8 w-8 place-items-center rounded-full text-[0.78rem] tabular-nums transition-colors ${
                  isSel
                    ? "bg-accent font-semibold text-cream"
                    : has
                      ? "bg-beige/15 text-cream hover:bg-beige hover:text-ink"
                      : `line-through ${out ? "text-muted/30" : "text-muted/55"}`
                } ${k === data.today && !isSel ? "ring-1 ring-beige/60" : ""}`}
              >
                {Number(k.slice(8))}
              </button>
            </span>
          );
        })}
      </div>
    </div>
  );
}

/* ── Week of slots (one column per day on desktop; the selected day only on small screens) ── */

function WeekGrid({
  data,
  weekStart,
  selected,
  onPickDay,
  onShift,
  onPickSlot,
}: {
  data: Data;
  weekStart: string;
  selected: string;
  onPickDay: (k: string) => void;
  onShift: (n: number) => void;
  onPickSlot: (s: Slot) => void;
}) {
  const days = useMemo(() => Array.from({ length: 7 }, (_, i) => addDays(weekStart, i)), [weekStart]);
  const rows = Math.max(1, ...days.map((d) => data.byDay.get(d)?.length ?? 0));
  const canPrev = weekStart > data.today;
  const canNext = !!data.lastDay && addDays(weekStart, 7) <= data.lastDay;
  const slotBtn =
    "w-full rounded-full border border-line-strong py-2.5 text-[0.85rem] font-medium tabular-nums text-cream transition-colors duration-300 hover:border-beige hover:bg-beige hover:text-ink";
  const label = (s: Slot) =>
    `${fmtKey(keyInZone(s.start, data.tz), { weekday: "long", day: "numeric", month: "long" })}, ${fmtTime(s.start, data.tz)}`;
  const selSlots = data.byDay.get(selected) ?? [];

  return (
    <div>
      {/* Desktop: 7 columns */}
      <div className="hidden grid-cols-[2.25rem_repeat(7,minmax(0,1fr))_2.25rem] gap-x-3 lg:grid">
        <div className="pt-3">
          <IconButton label="Previous week" disabled={!canPrev} onClick={() => onShift(-7)}>
            <ChevronLeft className="h-5 w-5" />
          </IconButton>
        </div>
        {days.map((d) => {
          const isSel = d === selected;
          const slots = data.byDay.get(d) ?? [];
          return (
            <div key={d} className="flex min-w-0 flex-col items-center">
              <button
                type="button"
                onClick={() => slots.length && onPickDay(d)}
                disabled={!slots.length}
                aria-label={fmtKey(d, { weekday: "long", day: "numeric", month: "long" })}
                className={`grid h-16 w-16 place-items-center rounded-full leading-none transition-colors ${
                  isSel ? "bg-accent text-cream" : "text-cream enabled:hover:bg-ink-3"
                }`}
              >
                <span className="text-[0.66rem] font-semibold uppercase tracking-[0.12em] text-current opacity-75">
                  {fmtKey(d, { weekday: "short" })}
                </span>
                <span className="-mt-2 text-2xl tabular-nums">{Number(d.slice(8))}</span>
              </button>
              <ul className="mt-5 flex w-full flex-col gap-3">
                {Array.from({ length: rows }, (_, i) => {
                  const s = slots[i];
                  return (
                    <li key={i} className="grid h-11 place-items-center">
                      {s ? (
                        <button type="button" onClick={() => onPickSlot(s)} aria-label={label(s)} className={slotBtn}>
                          {fmtTime(s.start, data.tz)}
                        </button>
                      ) : (
                        <span className="h-px w-4 bg-line-strong" aria-hidden="true" />
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
        <div className="pt-3">
          <IconButton label="Next week" disabled={!canNext} onClick={() => onShift(7)}>
            <ChevronRight className="h-5 w-5" />
          </IconButton>
        </div>
      </div>

      {/* Small screens: the selected day */}
      <div className="lg:hidden">
        <p className="border-t border-line pt-6 font-medium text-cream">
          {fmtKey(selected, { weekday: "long", day: "numeric", month: "long" })}
        </p>
        <ul className="mt-4 grid grid-cols-2 gap-3 min-[30rem]:grid-cols-3">
          {selSlots.map((s) => (
            <li key={s.start}>
              <button type="button" onClick={() => onPickSlot(s)} aria-label={label(s)} className={slotBtn}>
                {fmtTime(s.start, data.tz)}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/* ── Small pieces ── */

function IconButton({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string;
  disabled?: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="grid h-9 w-9 place-items-center rounded-full text-beige transition-colors enabled:hover:bg-ink-3 enabled:hover:text-cream disabled:opacity-25"
    >
      <span aria-hidden="true">{children}</span>
      <span className="sr-only">{label}</span>
    </button>
  );
}

function Field({
  uid,
  name,
  label,
  value,
  onChange,
  error,
  optional,
  textarea,
  type = "text",
  autoComplete,
  autoFocus,
}: {
  uid: string;
  name: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
  optional?: boolean;
  textarea?: boolean;
  type?: string;
  autoComplete?: string;
  autoFocus?: boolean;
}) {
  const id = `${uid}-${name}`;
  const cls = `mt-2 w-full rounded-xl border bg-ink px-4 py-3 text-[0.95rem] text-cream transition-colors focus:border-beige focus:outline-none ${
    error ? "border-accent-ink" : "border-line-strong"
  }`;
  const common = {
    id,
    name,
    value,
    autoFocus,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error ? `${id}-err` : undefined,
    className: cls,
  };
  return (
    <div>
      <label htmlFor={id} className="label text-[0.64rem] text-beige">
        {label}
        {optional ? <span className="ml-1.5 normal-case tracking-normal text-muted">(optional)</span> : null}
      </label>
      {textarea ? (
        <textarea {...common} rows={3} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <input {...common} type={type} autoComplete={autoComplete} required={!optional} onChange={(e) => onChange(e.target.value)} />
      )}
      {error ? (
        <p id={`${id}-err`} className="mt-1.5 flex items-center gap-1.5 text-sm text-accent-ink">
          <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" /> {error}
        </p>
      ) : null}
    </div>
  );
}
