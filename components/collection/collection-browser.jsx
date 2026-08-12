"use client";

import { useMemo, useState } from "react";

import { CATEGORIES, GARMENTS } from "@/content/garments";
import { canSize, scoreGarment } from "@/lib/fit";
import { cn } from "@/lib/utils";
import { GarmentCard } from "@/components/garment/garment-card";
import { useFit } from "@/context/fit-provider";

/**
 * The collection.
 *
 * WHY THERE IS NO GENDER FILTER. There is one catalogue and one size run, so the
 * only honest axes are what the garment is and where it sits on the body. The
 * filters here are category and layer role — the two questions someone actually
 * has ("I need a shirt", "I need something to go over this").
 *
 * WHY "FITS ME" IS A FILTER. Once measurements exist, the most useful filter on
 * a clothing site is the one nobody offers: show me only what my size run
 * actually covers well. Because every garment publishes its measurements, that
 * is answerable — a piece stays in when some size lands within tolerance of the
 * ease it was drafted with.
 *
 * Filtering happens client-side over ten garments, so it is instant and needs no
 * URL state. Results are announced politely so a screen-reader user hears the
 * count change instead of silently losing the grid.
 */

const SORTS = [
  { key: "house", label: "House order" },
  { key: "price-asc", label: "Price ↑" },
  { key: "price-desc", label: "Price ↓" },
  { key: "weight", label: "Heaviest" },
];

export function CollectionBrowser({ className }) {
  const { body, profile, hasProfile } = useFit();

  const [category, setCategory] = useState("all");
  const [sort, setSort] = useState("house");
  const [fitsOnly, setFitsOnly] = useState(false);

  const garments = useMemo(() => {
    let out = [...GARMENTS];

    if (category !== "all") {
      out = out.filter((g) => g.category === category);
    }

    if (fitsOnly && hasProfile) {
      out = out.filter((g) => {
        if (!canSize(body, g.category)) return false;
        const score = scoreGarment(g, body, profile.preference);
        if (!score?.best) return false;
        const row = score.rows.find((r) => r.size === score.best);
        /* "Fits" means the best size is not one of the two failure verdicts —
         * a piece that only ever reads as tight or oversized on this body is
         * not something to recommend. */
        return row ? row.verdict !== "tight" && row.verdict !== "oversized" : false;
      });
    }

    switch (sort) {
      case "price-asc":
        out.sort((a, b) => a.price - b.price);
        break;
      case "price-desc":
        out.sort((a, b) => b.price - a.price);
        break;
      case "weight":
        out.sort((a, b) => b.gsm - a.gsm);
        break;
      default:
        break;
    }

    return out;
  }, [category, sort, fitsOnly, hasProfile, body, profile.preference]);

  return (
    <div className={cn("flex flex-col gap-8", className)}>
      {/* Controls. */}
      <div className="flex flex-col gap-5 border-b border-rule pb-5">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
          {/* Category — a tab-like row of real buttons with aria-pressed, not
            * a tablist, because the grid below is one region that changes. */}
          <div className="flex flex-wrap items-center gap-x-1 gap-y-1">
            <span className="eyebrow mr-2">Category</span>
            {[{ key: "all", label: "Everything" }, ...CATEGORIES].map((c) => (
              <button
                key={c.key}
                type="button"
                aria-pressed={category === c.key}
                onClick={() => setCategory(c.key)}
                className={cn(
                  "border px-3 py-1.5 font-mono text-[0.6875rem] uppercase tracking-[0.12em] transition-colors duration-200 ease-draft",
                  category === c.key
                    ? "border-ink bg-ink text-paper"
                    : "border-transparent text-slate hover:border-rule hover:text-ink",
                )}
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
          <div className="flex items-center gap-2">
            <label htmlFor="collection-sort" className="eyebrow">
              Sort
            </label>
            <select
              id="collection-sort"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="h-9 border border-rule bg-card px-2.5 font-mono text-[0.75rem] text-ink"
            >
              {SORTS.map((s) => (
                <option key={s.key} value={s.key}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>

          {hasProfile ? (
            <label className="flex cursor-pointer items-center gap-2.5">
              <input
                type="checkbox"
                checked={fitsOnly}
                onChange={(e) => setFitsOnly(e.target.checked)}
                className="h-4 w-4 border-rule accent-chalk"
              />
              <span className="font-mono text-[0.6875rem] uppercase tracking-[0.12em] text-ink">
                Only what fits me
              </span>
            </label>
          ) : (
            <p className="font-mono text-[0.6875rem] text-slate">
              <a
                href="/fit"
                className="text-chalk underline decoration-chalk/40 underline-offset-4 hover:decoration-chalk"
              >
                Add measurements
              </a>{" "}
              to see your size on every piece.
            </p>
          )}
        </div>
      </div>

      {/* Count, announced. */}
      <p aria-live="polite" className="font-mono text-[0.75rem] tabular-nums text-slate">
        {garments.length} {garments.length === 1 ? "piece" : "pieces"}
        {category !== "all" ? ` in ${CATEGORIES.find((c) => c.key === category)?.label.toLowerCase()}` : ""}
        {fitsOnly ? " that fit you" : ""}
      </p>

      {garments.length === 0 ? (
        <div className="panel p-8 text-center">
          <p className="text-[0.9375rem] text-ink">
            Nothing in this category lands inside tolerance on your measurements.
          </p>
          <p className="mx-auto mt-2 max-w-prose text-[0.875rem] leading-relaxed text-slate">
            That is worth knowing rather than hiding. Try a different fit
            preference, or clear the filter to see every piece with its actual
            ease.
          </p>
        </div>
      ) : (
        <ul className="grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {garments.map((garment) => (
            <li key={garment.slug}>
              <GarmentCard garment={garment} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
