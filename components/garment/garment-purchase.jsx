"use client";

import { useMemo, useState } from "react";

import { canSize, formatMeasurement, scoreGarment } from "@/lib/fit";
import { cn, formatPrice } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { MeasurementTable } from "@/components/garment/measurement-table";
import { SizeRecommendation } from "@/components/fit/size-recommendation";
import { FitFinder } from "@/components/fit/fit-finder";
import { useCart } from "@/context/cart-provider";
import { useFit } from "@/context/fit-provider";

/**
 * The buying panel and the sizing evidence beneath it.
 *
 * WHY THE SIZE PICKER SHOWS MEASUREMENTS. Each size button carries the actual
 * chest or seat figure underneath the letter, so choosing is comparing numbers
 * rather than trusting a letter that means something different at every brand.
 *
 * WHY NOTHING IS PRESELECTED WITHOUT MEASUREMENTS. Preselecting M by default is
 * how the industry quietly encodes an average body as the norm — the exact thing
 * this brand exists to refuse. With measurements, the recommendation is
 * preselected because it was calculated. Without them, nothing is.
 */

/**
 * @param {Object} props
 * @param {import('@/content/garments').Garment} props.garment
 */
export function GarmentPurchase({ garment }) {
  const { body, profile, hasProfile } = useFit();
  const { add } = useCart();

  const sizeable = hasProfile && canSize(body, garment.category);
  const score = useMemo(
    () => (sizeable ? scoreGarment(garment, body, profile.preference) : null),
    [sizeable, garment, body, profile.preference],
  );

  /* `null` until either the wearer picks or a recommendation exists. */
  const [picked, setPicked] = useState(null);
  const [showFinder, setShowFinder] = useState(false);
  const [added, setAdded] = useState(false);

  const selected = picked ?? score?.best ?? null;
  const governing = garment.category === "trousers" ? "hip" : "chest";

  const handleAdd = () => {
    if (!selected) return;
    add(garment.slug, selected, 1);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 2400);
  };

  return (
    <>
      <div className="flex flex-col gap-7">
        {/* Size picker. */}
        <div>
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <p className="eyebrow text-ink">Size</p>
            <p className="font-mono text-[0.6875rem] text-slate">
              {governing === "hip" ? "Seat" : "Chest"}, measured flat and doubled
            </p>
          </div>

          <fieldset className="mt-3">
            <legend className="sr-only">Choose a size for the {garment.name}</legend>

            <div className="grid grid-cols-4 gap-2 sm:grid-cols-7">
              {garment.sizes.map((size) => {
                const value = garment.flat[size]?.[governing];
                const isSelected = selected === size;
                const isRecommended = score?.best === size;

                return (
                  <label
                    key={size}
                    className={cn(
                      "relative flex cursor-pointer flex-col items-center border py-2.5 transition-colors duration-200 ease-draft",
                      isSelected
                        ? "border-ink bg-ink text-paper"
                        : "border-rule bg-card text-ink hover:border-ink/50",
                    )}
                  >
                    <input
                      type="radio"
                      name="size"
                      value={size}
                      checked={isSelected}
                      onChange={() => setPicked(size)}
                      className="sr-only"
                    />
                    <span className="font-mono text-[0.8125rem] uppercase tabular-nums">
                      {size}
                    </span>
                    <span
                      className={cn(
                        "mt-0.5 font-mono text-[0.625rem] tabular-nums",
                        isSelected ? "text-paper/70" : "text-slate",
                      )}
                    >
                      {typeof value === "number" && value > 0
                        ? formatMeasurement(value, profile.unit)
                        : "—"}
                    </span>
                    {/* The recommendation carries a caret above the button, so
                      * it is marked without relying on the fill colour. */}
                    {isRecommended ? (
                      <span
                        aria-hidden="true"
                        className={cn(
                          "absolute -top-2.5 font-mono text-[0.625rem]",
                          isSelected ? "text-chalk" : "text-chalk",
                        )}
                      >
                        ▾
                      </span>
                    ) : null}
                  </label>
                );
              })}
            </div>
          </fieldset>

          {score?.best ? (
            <p className="mt-3 font-mono text-[0.75rem] text-slate">
              <span aria-hidden="true" className="mr-1 text-chalk">
                ▾
              </span>
              {score.best} is your size in this piece, on the measurements you
              entered.
            </p>
          ) : (
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <p className="font-mono text-[0.75rem] text-slate">
                No measurements yet — pick from the numbers above, or let the
                site work it out.
              </p>
              <button
                type="button"
                onClick={() => setShowFinder((v) => !v)}
                aria-expanded={showFinder}
                className="font-mono text-[0.75rem] uppercase tracking-[0.12em] text-chalk underline decoration-chalk/40 underline-offset-4 hover:decoration-chalk"
              >
                {showFinder ? "Hide" : "Find my size"}
              </button>
            </div>
          )}
        </div>

        {/* Inline fit finder, so nobody has to leave the page to size a piece. */}
        {showFinder && !sizeable ? (
          <div className="animate-rise-in border border-rule bg-card p-5">
            <FitFinder compact />
          </div>
        ) : null}

        <div className="flex flex-col gap-3">
          <Button variant="solid" size="lg" onClick={handleAdd} disabled={!selected}>
            {selected ? `Add size ${selected} — ${formatPrice(garment.price)}` : "Choose a size"}
          </Button>

          {/* Confirmation is announced, not just drawn. */}
          <p aria-live="polite" className="min-h-[1.25rem] font-mono text-[0.75rem] text-slate">
            {added ? `Added ${garment.name}, size ${selected}, to your bag.` : ""}
          </p>
        </div>
      </div>

      {/* The evidence. */}
      <section aria-labelledby="sizing-heading" className="mt-16 border-t border-ink/20 pt-10">
        <h2 id="sizing-heading" className="font-display text-display-sm uppercase text-ink">
          Sizing
        </h2>

        {score ? (
          <SizeRecommendation
            garment={garment}
            score={score}
            unit={profile.unit}
            selectedSize={selected}
            onSelectSize={setPicked}
            className="mt-8"
          />
        ) : (
          <div className="mt-6 border border-rule bg-card p-5">
            <p className="max-w-prose text-[0.9375rem] leading-relaxed text-ink">
              Enter your {governing === "hip" ? "seat" : "chest"} measurement and
              this section becomes a recommendation with the whole calculation
              shown — how much room each size gives you and what the next one up
              changes.
            </p>
            <Button href="/fit" variant="outline" size="sm" className="mt-4">
              Add measurements
            </Button>
          </div>
        )}

        <div className="mt-12">
          <MeasurementTable garment={garment} unit={profile.unit} highlight={selected} />
        </div>
      </section>
    </>
  );
}
