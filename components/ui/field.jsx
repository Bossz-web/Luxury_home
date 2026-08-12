"use client";

import { useId } from "react";

import { cn } from "@/lib/utils";

/**
 * Form primitives for the fit finder.
 *
 * ACCESSIBILITY IS THE WHOLE POINT HERE. This site asks people for body
 * measurements, which is a sensitive thing to ask, so the inputs have to be
 * unambiguous: a real `<label>` bound to every control, the unit stated in the
 * label rather than only in a placeholder, help text and errors wired through
 * `aria-describedby`, and `aria-invalid` set so the failure is announced and not
 * merely drawn in red.
 */

/**
 * A labelled numeric measurement input.
 *
 * @param {Object} props
 * @param {string} props.label
 * @param {number | ""} props.value
 * @param {(value: number | "") => void} props.onChange
 * @param {string} [props.unit] Shown in the label and as a suffix inside the field.
 * @param {string} [props.hint]
 * @param {string} [props.error]
 * @param {string} [props.className]
 */
export function MeasurementField({
  label,
  value,
  onChange,
  unit = "cm",
  hint,
  error,
  className,
}) {
  const id = useId();
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;

  /* Describe with whichever of hint/error exist, in reading order. */
  const describedBy = [hint ? hintId : null, error ? errorId : null]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <label htmlFor={id} className="eyebrow text-ink">
        {label} <span className="text-slate">({unit})</span>
      </label>

      <div className="relative">
        <input
          id={id}
          type="number"
          inputMode="decimal"
          /* No `step` narrower than 0.1: half-centimetre precision is real, and
           * a stricter step would silently reject a legitimate 96.5. */
          step="0.1"
          min="0"
          value={value}
          onChange={(e) => {
            const raw = e.target.value;
            onChange(raw === "" ? "" : Number(raw));
          }}
          aria-describedby={describedBy || undefined}
          aria-invalid={error ? "true" : undefined}
          className={cn(
            "h-12 w-full border bg-card pl-3.5 pr-12 font-mono text-base tabular-nums text-ink",
            "placeholder:text-slate/60 transition-colors duration-200 ease-draft",
            error ? "border-thread" : "border-rule focus:border-chalk",
          )}
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 font-mono text-label text-slate"
        >
          {unit}
        </span>
      </div>

      {hint ? (
        <p id={hintId} className="text-[0.8125rem] leading-snug text-slate">
          {hint}
        </p>
      ) : null}

      {/* Errors are prefixed with a caret so the message is not identified by
        * colour alone, and announced politely rather than interrupting typing. */}
      {error ? (
        <p
          id={errorId}
          className="flex gap-1.5 font-mono text-[0.75rem] leading-snug text-thread"
        >
          <span aria-hidden="true">↳</span>
          <span>{error}</span>
        </p>
      ) : null}
    </div>
  );
}

/**
 * A segmented choice, built as a real radio group.
 *
 * Used for the unit toggle and the fit preference. Radios rather than buttons,
 * so arrow keys move between options and the selected state is announced —
 * behaviour a row of styled buttons would have to reimplement badly.
 *
 * @param {Object} props
 * @param {string} props.legend
 * @param {{ key: string, label: string, note?: string }[]} props.options
 * @param {string} props.value
 * @param {(key: string) => void} props.onChange
 * @param {boolean} [props.showNotes] Render each option's note beneath the row.
 * @param {string} [props.className]
 */
export function ChoiceGroup({
  legend,
  options,
  value,
  onChange,
  showNotes = false,
  className,
}) {
  const name = useId();
  const active = options.find((o) => o.key === value);

  return (
    <fieldset className={cn("flex flex-col gap-2", className)}>
      <legend className="eyebrow mb-2 text-ink">{legend}</legend>

      <div className="flex flex-wrap border border-rule bg-card p-1">
        {options.map((option) => {
          const selected = option.key === value;
          return (
            <label
              key={option.key}
              className={cn(
                "flex-1 cursor-pointer text-center font-mono text-label uppercase",
                "px-3 py-2.5 transition-colors duration-200 ease-draft",
                selected ? "bg-ink text-paper" : "text-slate hover:bg-ink/5 hover:text-ink",
              )}
            >
              <input
                type="radio"
                name={name}
                value={option.key}
                checked={selected}
                onChange={() => onChange(option.key)}
                /* Visually hidden, not `display:none` — the input must stay
                 * focusable so the group is keyboard operable. */
                className="sr-only"
              />
              {option.label}
            </label>
          );
        })}
      </div>

      {showNotes && active?.note ? (
        <p className="text-[0.8125rem] leading-snug text-slate">{active.note}</p>
      ) : null}
    </fieldset>
  );
}
