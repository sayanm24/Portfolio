import { Fragment } from "react";

/**
 * Splits text into animatable spans for the hero intro (see MotionProvider).
 * The visual copy is aria-hidden and the full sentence is given once to screen readers,
 * so assistive tech never reads it letter by letter.
 */
export function SplitChars({ text, className = "" }: { text: string; className?: string }) {
  return (
    <>
      <span className="sr-only">{text}</span>
      {/* nowrap: separate inline-block letters would otherwise let the browser break mid-word */}
      <span aria-hidden="true" className="whitespace-nowrap">
        {text.split("").map((ch, i) =>
          ch === " " ? (
            " "
          ) : (
            <span key={i} data-hero-char className={`inline-block ${className}`}>
              {ch}
            </span>
          ),
        )}
      </span>
    </>
  );
}

export function SplitWords({ text }: { text: string }) {
  const words = text.split(" ");
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((w, i) => (
          <Fragment key={i}>
            <span data-hero-word className="inline-block">
              {w}
            </span>
            {i < words.length - 1 ? " " : null}
          </Fragment>
        ))}
      </span>
    </>
  );
}
