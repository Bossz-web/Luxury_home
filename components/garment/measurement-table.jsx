import { cn } from "@/lib/utils";
import { formatMeasurement } from "@/lib/fit";

/**
 * The garment measurement table.
 *
 * No `"use client"`: this is a pure presentational component with no state,
 * effects or handlers, so it renders on the server wherever a server page (the
 * product page) uses it, and is equally importable into a client component (the
 * fit finder) — where it simply renders as part of that client tree.
 *
 * WHY THIS IS ON EVERY PRODUCT PAGE, NOT BEHIND A LINK. A brand that sizes by
 * measurement has to publish the measurements. Hiding them in a modal called
 * "size guide" is the old model wearing new language — it treats the numbers as
 * a footnote to the label rather than the thing the label abbreviates.
 *
 * These are FLAT measurements: the garment laid on a table and measured edge to
 * edge, doubled where the value is a circumference. That is what a tailor
 * records, and it is reproducible — anyone can check it against a garment they
 * already own, which is the whole point.
 *
 * Built as a real `<table>` with `<caption>` and scoped headers, so a screen
 * reader can navigate it by row and column. A grid of divs would lose that.
 */

/** Which rows to show, in order, with the label each one carries. */
const ROWS = [
  { key: "chest", label: "Chest", note: "Pit to pit, doubled" },
  { key: "waist", label: "Waist", note: "At the narrowest, doubled" },
  { key: "hip", label: "Seat", note: "At the fullest, doubled" },
  { key: "length", label: "Length", note: "Centre back, collar to hem" },
  { key: "inseam", label: "Inseam", note: "Crotch to hem" },
  { key: "shoulder", label: "Shoulder", note: "Seam to seam across the back" },
  { key: "sleeve", label: "Sleeve", note: "Shoulder point to cuff" },
];

/**
 * @param {Object} props
 * @param {import('@/content/garments').Garment} props.garment
 * @param {"cm" | "in"} [props.unit]
 * @param {string} [props.highlight] A size to mark — normally the recommendation.
 * @param {string} [props.className]
 */
export function MeasurementTable({ garment, unit = "cm", highlight, className }) {
  /* Only render a row if at least one size actually carries that measurement —
   * a vest has no sleeve, a trouser has no shoulder. */
  const rows = ROWS.filter((row) =>
    garment.sizes.some((size) => {
      const value = garment.flat[size]?.[row.key];
      return typeof value === "number" && value > 0;
    }),
  );

  return (
    <div className={cn("w-full", className)}>
      <div className="overflow-x-auto">
        <table className="spec-table w-full min-w-[36rem] border-collapse text-left">
          <caption className="mb-3 text-left">
            <span className="eyebrow">Garment measurements — {unit === "in" ? "inches" : "centimetres"}</span>
            <span className="mt-1.5 block max-w-prose text-[0.8125rem] leading-relaxed text-slate">
              Measured flat, laid on a table. Circumferences are doubled so they
              compare directly to a measurement taken around your body. Allow
              1cm either way — cloth is not sheet metal.
            </span>
          </caption>

          <thead>
            <tr className="border-b border-ink/20">
              <th scope="col" className="py-2.5 pr-4 font-mono text-label uppercase text-slate">
                <span className="sr-only">Measurement</span>
              </th>
              {garment.sizes.map((size) => {
                const marked = size === highlight;
                return (
                  <th
                    key={size}
                    scope="col"
                    className={cn(
                      "px-2.5 py-2.5 text-center font-mono text-label uppercase tabular-nums",
                      marked ? "text-ink" : "text-slate",
                    )}
                  >
                    {/* The recommendation is marked with a caret as well as
                      * weight, so the mark is not colour or boldness alone. */}
                    {marked ? (
                      <span className="flex flex-col items-center gap-0.5">
                        <span aria-hidden="true" className="text-chalk">
                          ▾
                        </span>
                        <span className="font-semibold">{size}</span>
                        <span className="sr-only">— your size</span>
                      </span>
                    ) : (
                      <span className="flex flex-col items-center gap-0.5">
                        <span aria-hidden="true" className="text-transparent">
                          ▾
                        </span>
                        {size}
                      </span>
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>

          <tbody>
            {rows.map((row) => (
              <tr key={row.key} className="border-b border-rule/70">
                <th scope="row" className="py-3 pr-4 align-top">
                  <span className="block font-mono text-spec text-ink">{row.label}</span>
                  <span className="mt-0.5 block font-mono text-[0.6875rem] leading-snug text-slate">
                    {row.note}
                  </span>
                </th>
                {garment.sizes.map((size) => {
                  const value = garment.flat[size]?.[row.key];
                  const marked = size === highlight;
                  return (
                    <td
                      key={size}
                      className={cn(
                        "px-2.5 py-3 text-center font-mono text-spec tabular-nums",
                        marked ? "bg-chalk/[0.07] font-semibold text-ink" : "text-slate",
                      )}
                    >
                      {typeof value === "number" && value > 0
                        ? formatMeasurement(value, unit)
                        : "—"}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
