"use client";

import { useId, useRef, useState, type FormEvent } from "react";
import { AlertCircle, CheckCircle, Spinner, Send } from "@/components/ui/icons";
import { site } from "@/data/site";

type Fields = { name: string; email: string; subject: string; message: string };
type Errors = Partial<Record<keyof Fields, string>>;
type Status = "idle" | "sending" | "sent" | "mailto" | "error";

/**
 * Sends to a form backend when NEXT_PUBLIC_FORM_ENDPOINT is set (Formspree-compatible:
 * JSON POST, 2xx = success). Without it, opens the visitor's email app with the message
 * pre-filled, so the form always works.
 */
const ENDPOINT = process.env.NEXT_PUBLIC_FORM_ENDPOINT;

function validate(f: Fields): Errors {
  const e: Errors = {};
  if (f.name.trim().length < 2) e.name = "Please enter your name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email.trim())) e.email = "Please enter a valid email address.";
  if (f.subject.trim().length < 3) e.subject = "Please add a short subject.";
  if (f.message.trim().length < 10) e.message = "Please write a message of at least 10 characters.";
  return e;
}

export function ContactForm() {
  const uid = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const [fields, setFields] = useState<Fields>({ name: "", email: "", subject: "", message: "" });
  const [errors, setErrors] = useState<Errors>({});
  const [touched, setTouched] = useState<Partial<Record<keyof Fields, boolean>>>({});
  const [status, setStatus] = useState<Status>("idle");

  const update = (k: keyof Fields, v: string) => {
    const next = { ...fields, [k]: v };
    setFields(next);
    if (touched[k]) setErrors(validate(next));
  };

  const onBlur = (k: keyof Fields) => {
    setTouched((t) => ({ ...t, [k]: true }));
    setErrors(validate(fields));
  };

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const errs = validate(fields);
    setErrors(errs);
    setTouched({ name: true, email: true, subject: true, message: true });
    if (Object.keys(errs).length) {
      const first = Object.keys(errs)[0];
      formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    // Honeypot: bots fill hidden fields, people don't.
    const trap = formRef.current?.querySelector<HTMLInputElement>('[name="_gotcha"]');
    if (trap?.value) return;

    if (!ENDPOINT) {
      const body = `${fields.message}\n\n— ${fields.name} (${fields.email})`;
      window.location.href = `mailto:${site.email}?subject=${encodeURIComponent(fields.subject)}&body=${encodeURIComponent(body)}`;
      setStatus("mailto");
      return;
    }

    setStatus("sending");
    try {
      const res = await fetch(ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(fields),
      });
      if (!res.ok) throw new Error(String(res.status));
      setStatus("sent");
      setFields({ name: "", email: "", subject: "", message: "" });
      setTouched({});
    } catch {
      setStatus("error");
    }
  };

  const input =
    "mt-2 w-full rounded-xl border bg-ink px-4 py-3.5 text-[0.95rem] text-cream placeholder:text-muted/60 transition-colors duration-300 focus:border-beige focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-beige";

  const field = (k: keyof Fields, label: string, props: Record<string, unknown> = {}, textarea = false) => {
    const id = `${uid}-${k}`;
    const errId = `${id}-error`;
    const err = touched[k] ? errors[k] : undefined;
    const common = {
      id,
      name: k,
      value: fields[k],
      onBlur: () => onBlur(k),
      "aria-invalid": err ? true : undefined,
      "aria-describedby": err ? errId : undefined,
      className: `${input} ${err ? "border-accent-ink" : "border-line-strong"}`,
      required: true,
      ...props,
    };
    return (
      <div className={textarea ? "sm:col-span-2" : ""}>
        <label htmlFor={id} className="label text-[0.64rem] text-beige">
          {label}
        </label>
        {textarea ? (
          <textarea {...common} rows={6} onChange={(e) => update(k, e.target.value)} />
        ) : (
          <input {...common} onChange={(e) => update(k, e.target.value)} />
        )}
        {err ? (
          <p id={errId} className="mt-2 flex items-center gap-1.5 text-sm text-accent-ink">
            <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" /> {err}
          </p>
        ) : null}
      </div>
    );
  };

  return (
    <form ref={formRef} noValidate onSubmit={onSubmit} className="rounded-[1.75rem] border border-line bg-ink-2 p-6 sm:p-9" aria-describedby={`${uid}-status`}>
      <div className="grid gap-6 sm:grid-cols-2">
        {field("name", "Name", { autoComplete: "name", placeholder: "Your name" })}
        {field("email", "Email", { type: "email", autoComplete: "email", placeholder: "you@example.com", inputMode: "email" })}
        <div className="sm:col-span-2">{field("subject", "Subject", { placeholder: "Internship opportunity, collaboration…" })}</div>
        {field("message", "Message", { placeholder: "Tell me a little about what you have in mind." }, true)}
      </div>
      <input type="text" name="_gotcha" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />

      <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <button
          type="submit"
          disabled={status === "sending"}
          className="inline-flex items-center justify-center gap-2.5 rounded-full bg-accent px-7 py-3.5 text-[0.8rem] font-semibold uppercase tracking-[0.16em] text-cream transition-colors duration-300 hover:bg-cream hover:text-ink disabled:cursor-wait disabled:opacity-70"
        >
          {status === "sending" ? (
            <Spinner className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <Send className="h-4 w-4" aria-hidden="true" />
          )}
          {status === "sending" ? "Sending…" : "Send message"}
        </button>
        <p className="text-xs text-muted">{ENDPOINT ? "I usually reply within a few days." : "Opens your email app with the message ready."}</p>
      </div>

      <div id={`${uid}-status`} role="status" aria-live="polite" className="mt-6 empty:hidden">
        {status === "sent" ? (
          <p className="flex items-start gap-3 rounded-xl border border-[#7fbf8a]/40 bg-[#7fbf8a]/10 p-4 text-sm text-cream">
            <CheckCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#7fbf8a]" aria-hidden="true" />
            Thank you! Your message has been sent. I&apos;ll get back to you soon.
          </p>
        ) : null}
        {status === "mailto" ? (
          <p className="flex items-start gap-3 rounded-xl border border-line-strong bg-ink p-4 text-sm text-cream">
            <CheckCircle className="mt-0.5 h-4 w-4 shrink-0 text-beige" aria-hidden="true" />
            <span>
              Your email app should now be open with the message ready to send. If nothing happened, write to{" "}
              <a className="underline decoration-accent underline-offset-4" href={`mailto:${site.email}`}>
                {site.email}
              </a>
              .
            </span>
          </p>
        ) : null}
        {status === "error" ? (
          <p className="flex items-start gap-3 rounded-xl border border-accent-ink/50 bg-accent/10 p-4 text-sm text-cream">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-accent-ink" aria-hidden="true" />
            <span>
              Something went wrong and the message wasn&apos;t sent. Please try again, or email{" "}
              <a className="underline decoration-accent underline-offset-4" href={`mailto:${site.email}`}>
                {site.email}
              </a>{" "}
              directly.
            </span>
          </p>
        ) : null}
      </div>
    </form>
  );
}
