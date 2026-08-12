"use client";

import Link from "next/link";

import { GARMENTS } from "@/content/garments";
import { canSize, formatMeasurement, scoreGarment } from "@/lib/fit";
import { cn } from "@/lib/utils";
import { TechnicalFlat } from "@/components/garment/technical-flat";
import { useFit } from "@/context/fit-provider";

/**
 * Your size in everything, at once.
 *
 * WHY THIS VIEW EXISTS. It is the proof of the whole premise. A single body maps
 * to different letters across the collection — an M in the vest, an L in the tee,
 * an XL in the coat — and seeing that in one table is what makes the argument
 * that a size label is meaningless on its own. Nothing else on the site makes
 * the point this efficiently.
 */

const VERDICT_WORD = {
  ideal: "As drafted",
  snug: "Closer",
  loose: "Roomier",
  tight: "Too small",
  oversized: "Very roomy",
};

export function FitOverview({ className }) {
  const { body, profile, hasProfile } = useFit();

  if (!hasProfile) {
    return (
      <div className={cn("border border-rule bg-card p-6", className)}>
        <p className="eyebrow text-ink">Your sizes</p>
        <p className="mt-3 max-w-prose text-[0.9375rem] leading-relaxed text-slate">
          Enter a chest measurement above and this becomes a table of your size in
          every piece in the collection — with the ease each one gives you, so you
          can see the same body land on different letters.
        </p>
      </div>
    );
  }

  const rows = GARMENTS.map((garment) => {
    if (!canSize(body, garment.category)) {
      return { garment, score: null, row: null };
    }
    const score = scoreGarment(garment, body, profile.preference);
    const row = score?.best ? score.rows.find((r) => r.size === score.best) : null;
    return { garment, score, row };
  });

  const missing = rows.filter((r) => !r.row);

  return (
    <div className={cn("flex flex-col gap-5", className)}>
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <p className="eyebrow text-ink">Your size in every piece</p>
        <p className="font-mono text-[0.6875rem] text-slate">
          On a {formatMeasurement(Number(body.chest || body.hip), profile.unit)}{" "}
          {body.chest ? "chest" : "seat"}, fit set to{" "}
          {profile.preference === "true" ? "as cut" : profile.preference}
        </p>
      </div>

      <div className="overflow-x-auto">
        <table className="spec-table w-full min-w-[38rem] border-collapse text-left">
          <caption className="sr-only">
            Recommended size, ease and fit for every garment in the collection
          </caption>
          <thead>
            <tr className="border-b border-ink/20">
              <th scope="col" className="py-2.5 pr-4 font-mono text-label uppercase text-slate">
                Piece
              </th>
              <th scope="col" className="py-2.5 pr-4 font-mono text-label uppercase text-slate">
                Your size
              </th>
              <th scope="col" className="py-2.5 pr-4 font-mono text-label uppercase text-slate">
                Ease
              </th>
              <th scope="col" className="py-2.5 font-mono text-label uppercase text-slate">
                Reads as
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ garment, row }) => (
              <tr key={garment.slug} className="border-b border-rule/70">
                <th scope="row" className="py-3 pr-4">
                  <Link href={`/collection/${garment.slug}`} className="group flex items-center gap-3">
                    <span className="draft-grid flex h-11 w-9 shrink-0 items-center justify-center border border-rule bg-card p-1 text-ink">
                      <TechnicalFlat slug={garment.slug} />
                    </span>
                    <span className="flex flex-col">
                      <span className="font-display text-[0.875rem] uppercase leading-tight tracking-tight text-ink group-hover:text-chalk">
                        {garment.name}
                      </span>
                      <span className="font-mono text-[0.625rem] uppercase tracking-[0.12em] text-slate">
                        {garment.category}
                      </span>
                    </span>
                  </Link>
                </th>

                {row ? (
                  <>
                    <td className="py-3 pr-4 font-mono text-[0.9375rem] font-semibold tabular-nums text-ink">
                      {row.size}
                    </td>
                    <td className="py-3 pr-4 font-mono text-spec tabular-nums text-slate">
                      {row.ease > 0 ? "+" : ""}
                      {formatMeasurement(row.ease, profile.unit)}
                    </td>
                    <td
                      className={cn(
                        "py-3 font-mono text-spec",
                        row.verdict === "tight" ? "text-thread" : "text-slate",
                      )}
                    >
                      {VERDICT_WORD[row.verdict]}
                    </td>
                  </>
                ) : (
                  <td colSpan={3} className="py-3 font-mono text-spec text-slate">
                    Needs a {garment.category === "trousers" ? "seat" : "chest"} measurement
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {missing.length > 0 ? (
        <p className="max-w-prose text-[0.8125rem] leading-relaxed text-slate">
          {missing.length} {missing.length === 1 ? "piece is" : "pieces are"} fitted
          from a measurement you have not entered. Trousers are drafted from the
          seat rather than the waist, because a waistband can be let out and a
          seat cannot.
        </p>
      ) : (
        <p className="max-w-prose text-[0.8125rem] leading-relaxed text-slate">
          Notice that the letter changes across the collection while your body does
          not. That is the whole reason we publish measurements: a size label is a
          shorthand for one column of a table, and the table differs per piece.
        </p>
      )}
    </div>
  );
}
