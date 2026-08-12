"use client";

import { cn } from "@/lib/utils";
import { describeVerdict, formatMeasurement } from "@/lib/fit";
import { EaseDiagram } from "@/components/fit/ease-diagram";

/**
 * The recommendation.
 *
 * WHY IT SHOWS ITS WORKING. A size recommendation that just asserts an answer
 * is a black box, and a black box that is wrong once is never trusted again. So
 * this renders the whole ranked table: the recommended size is marked, but every
 * other size is there with its actual ease, and the wearer can see that L gives
 * 6cm more room and decide for themselves. The recommendation becomes an
 * opinion, which is what it actually is.
 *
 * The recommended row is marked three ways — a caret glyph, the word
 * "Recommended", and colour — so the marking survives without colour vision.
 */

/** Maps a verdict to how its row is drawn. Never colour alone. */
const VERDICT_STYLE = {
  ideal: { row: "text-ink", tag: "text-chalk", word: "As drafted" },
  snug: { row: "text-ink", tag: "text-slate", word: "Closer" },
  loose: { row: "text-ink", tag: "text-slate", word: "Roomier" },
  tight: { row: "text-slate", tag: "text-thread", word: "Too small" },
  oversized: { row: "text-slate", tag: "text-slate", word: "Very roomy" },
};

/**
 * @param {Object} props
 * @param {import('@/content/garments').Garment} props.garment
 * @param {ReturnType<typeof import('@/lib/fit').scoreGarment>} props.score
 * @param {"cm" | "in"} props.unit
 * @param {(size: string) => void} [props.onSelectSize]
 * @param {string} [props.selectedSize]
 * @param {string} [props.className]
 */
export function SizeRecommendation({
  garment,
  score,
  unit,
  onSelectSize,
  selectedSize,
  className,
}) {
  if (!score || !score.best) return null;

  const bestRow = score.rows.find((r) => r.size === score.best);
  if (!bestRow) return null;

  const alternateRow = score.alternate
    ? score.rows.find((r) => r.size === score.alternate)
    : null;

  return (
    <div className={cn("flex flex-col gap-6", className)}>
      {/* The answer, stated plainly and once. */}
      <div className="panel p-5 sm:p-6">
        <p className="eyebrow">Recommended size</p>
        <div className="mt-3 flex flex-wrap items-baseline gap-x-4 gap-y-1">
          <p className="font-display text-display-md uppercase leading-none text-ink">
            {score.best}
          </p>
          <p className="dimension">
            {bestRow.ease > 0 ? "+" : ""}
            {formatMeasurement(bestRow.ease, unit)} ease
          </p>
        </div>
        <p className="mt-3 max-w-prose text-[0.9375rem] leading-relaxed text-slate">
          {describeVerdict(bestRow.verdict, score.measurement)}{" "}
          {alternateRow ? (
            <>
              {alternateRow.size} is the nearest alternative at{" "}
              {alternateRow.ease > 0 ? "+" : ""}
              {formatMeasurement(alternateRow.ease, unit)} — take it if you prefer{" "}
              {alternateRow.ease > bestRow.ease ? "more" : "less"} room.
            </>
          ) : (
            <>No other size in the run comes close on this measurement.</>
          )}
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:gap-8">
        <EaseDiagram
          bodyValue={score.bodyValue}
          garmentValue={bestRow.garmentValue}
          measurement={score.measurement}
          unit={unit}
          verdict={bestRow.verdict}
        />

        {/* The full working. */}
        <div>
          <table className="spec-table w-full border-collapse text-left">
            <caption className="eyebrow mb-3 text-left">
              Every size against your {score.measurement === "hip" ? "seat" : "chest"} of{" "}
              {formatMeasurement(score.bodyValue, unit)}
            </caption>
            <thead>
              <tr className="border-b border-ink/20">
                <th scope="col" className="py-2 pr-3 font-mono text-label uppercase text-slate">
                  Size
                </th>
                <th scope="col" className="py-2 pr-3 font-mono text-label uppercase text-slate">
                  Garment
                </th>
                <th scope="col" className="py-2 pr-3 font-mono text-label uppercase text-slate">
                  Ease
                </th>
                <th scope="col" className="py-2 font-mono text-label uppercase text-slate">
                  Fit
                </th>
              </tr>
            </thead>
            <tbody>
              {score.rows.map((row) => {
                const style = VERDICT_STYLE[row.verdict];
                const recommended = row.size === score.best;
                const chosen = row.size === selectedSize;

                return (
                  <tr
                    key={row.size}
                    className={cn(
                      "border-b border-rule/70 transition-colors duration-200 ease-draft",
                      recommended && "bg-chalk/[0.07]",
                      chosen && !recommended && "bg-ink/[0.04]",
                    )}
                  >
                    <th
                      scope="row"
                      className={cn(
                        "py-2.5 pr-3 font-mono text-spec tabular-nums",
                        recommended ? "font-semibold text-ink" : style.row,
                      )}
                    >
                      <span className="flex items-center gap-1.5">
                        {/* Non-colour marker for the recommendation. */}
                        <span aria-hidden="true" className={recommended ? "text-chalk" : "text-transparent"}>
                          ▸
                        </span>
                        {onSelectSize ? (
                          <button
                            type="button"
                            onClick={() => onSelectSize(row.size)}
                            className="underline decoration-rule underline-offset-4 transition-colors hover:decoration-ink"
                          >
                            {row.size}
                            {recommended ? <span className="sr-only"> — recommended</span> : null}
                          </button>
                        ) : (
                          <>
                            {row.size}
                            {recommended ? <span className="sr-only"> — recommended</span> : null}
                          </>
                        )}
                      </span>
                    </th>
                    <td className={cn("py-2.5 pr-3 font-mono text-spec tabular-nums", style.row)}>
                      {formatMeasurement(row.garmentValue, unit)}
                    </td>
                    <td className={cn("py-2.5 pr-3 font-mono text-spec tabular-nums", style.row)}>
                      {row.ease > 0 ? "+" : ""}
                      {formatMeasurement(row.ease, unit)}
                    </td>
                    <td className={cn("py-2.5 font-mono text-spec", style.tag)}>{style.word}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          <p className="mt-4 max-w-prose text-[0.8125rem] leading-relaxed text-slate">
            Ease is the garment measurement minus your own. {garment.name} is
            drafted with {formatMeasurement(garment.ease, unit)} at the{" "}
            {score.measurement === "hip" ? "seat" : "chest"}; your preference
            shifts that target to {formatMeasurement(score.targetEase, unit)}.
          </p>
        </div>
      </div>
    </div>
  );
}
