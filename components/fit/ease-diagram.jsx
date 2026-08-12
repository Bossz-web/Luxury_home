"use client";

import { useId } from "react";

import { cn } from "@/lib/utils";
import { formatMeasurement } from "@/lib/fit";

/**
 * Ease, drawn.
 *
 * WHY A DRAWING AND NOT JUST A NUMBER. "16cm of ease" is meaningless to almost
 * everyone. Two nested outlines — the body inside, the garment around it — make
 * the same fact immediately legible: the gap you can see IS the ease. The number
 * stays on the drawing for anyone who wants it, so the graphic teaches the
 * vocabulary instead of replacing it.
 *
 * The two rings are scaled from the actual circumferences, so a garment with
 * 4cm of ease looks tight and one with 30cm looks like a coat. Nothing here is
 * decorative.
 */

const VIEWBOX = 220;
const CENTRE = VIEWBOX / 2;

/**
 * @param {Object} props
 * @param {number} props.bodyValue Body circumference, cm.
 * @param {number} props.garmentValue Garment circumference, cm.
 * @param {"chest" | "hip"} props.measurement
 * @param {"cm" | "in"} props.unit
 * @param {"ideal" | "snug" | "loose" | "tight" | "oversized"} props.verdict
 * @param {string} [props.className]
 */
export function EaseDiagram({
  bodyValue,
  garmentValue,
  measurement,
  unit,
  verdict,
  className,
}) {
  const ease = Math.round((garmentValue - bodyValue) * 10) / 10;

  /* Several diagrams can share a page, so the grid pattern needs a unique id —
   * `useId` output contains colons, which are legal in an id but awkward inside
   * a `url(#…)` reference, so they are stripped. */
  const gridId = `ease-grid-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;

  /* Scale so the largest garment in the collection (154cm) fills the frame and
   * every diagram on the site shares one scale — otherwise two flats could not
   * be compared. Circumference maps to width via a fixed divisor rather than a
   * true 2πr, because the reading is comparative, not geometric. */
  const scale = 82 / 154;
  const bodyR = (bodyValue * scale) / 2;
  const garmentR = (Math.max(garmentValue, bodyValue) * scale) / 2;

  const where = measurement === "hip" ? "seat" : "chest";
  const strokeForVerdict =
    verdict === "ideal" ? "hsl(var(--chalk))" : verdict === "tight" ? "hsl(var(--thread))" : "hsl(var(--slate))";

  return (
    <figure className={cn("flex flex-col gap-3", className)}>
      <div className="relative border border-rule bg-card">
        <svg
          viewBox={`0 0 ${VIEWBOX} ${VIEWBOX}`}
          className="h-auto w-full"
          role="img"
          aria-label={`${where} diagram: body ${formatMeasurement(bodyValue, unit)}, garment ${formatMeasurement(garmentValue, unit)}, ${formatMeasurement(ease, unit)} of ease.`}
        >
          {/* Squared drafting paper. */}
          <defs>
            <pattern id={gridId} width="20" height="20" patternUnits="userSpaceOnUse">
              <path
                d="M20 0 L0 0 0 20"
                fill="none"
                stroke="hsl(var(--rule) / 0.5)"
                strokeWidth="1"
              />
            </pattern>
          </defs>
          <rect width={VIEWBOX} height={VIEWBOX} fill={`url(#${gridId})`} />

          {/* The garment: dashed, because it is the drawn line, not the body. */}
          <ellipse
            cx={CENTRE}
            cy={CENTRE}
            rx={garmentR}
            ry={garmentR * 0.62}
            fill="hsl(var(--chalk) / 0.07)"
            stroke={strokeForVerdict}
            strokeWidth="1.8"
            strokeDasharray="5 4"
          />

          {/* The body: solid, filled, unambiguous. */}
          <ellipse
            cx={CENTRE}
            cy={CENTRE}
            rx={bodyR}
            ry={bodyR * 0.62}
            fill="hsl(var(--ink) / 0.08)"
            stroke="hsl(var(--ink))"
            strokeWidth="1.4"
          />

          {/* Dimension line across the ease gap on the right side, with the
            * arrow ticks a technical drawing uses. */}
          {garmentR > bodyR + 2 ? (
            <g stroke="hsl(var(--chalk))" strokeWidth="1.1">
              <line x1={CENTRE + bodyR} y1={CENTRE} x2={CENTRE + garmentR} y2={CENTRE} />
              <line x1={CENTRE + bodyR} y1={CENTRE - 4} x2={CENTRE + bodyR} y2={CENTRE + 4} />
              <line x1={CENTRE + garmentR} y1={CENTRE - 4} x2={CENTRE + garmentR} y2={CENTRE + 4} />
            </g>
          ) : null}
        </svg>

        {/* The ease value, set as a spec annotation over the drawing. */}
        <div className="absolute bottom-2 right-2 border border-rule bg-card px-2 py-1">
          <span className="dimension">
            {ease > 0 ? "+" : ""}
            {formatMeasurement(ease, unit)}
          </span>
        </div>
      </div>

      <figcaption className="flex flex-wrap items-center gap-x-4 gap-y-1.5 font-mono text-[0.75rem] text-slate">
        <span className="flex items-center gap-1.5">
          <span aria-hidden="true" className="h-2.5 w-2.5 border border-ink bg-ink/10" />
          Your {where} {formatMeasurement(bodyValue, unit)}
        </span>
        <span className="flex items-center gap-1.5">
          <span
            aria-hidden="true"
            className="h-2.5 w-2.5 border border-dashed border-chalk bg-chalk/10"
          />
          Garment {formatMeasurement(garmentValue, unit)}
        </span>
      </figcaption>
    </figure>
  );
}
