"use client";

import { useMemo, useState } from "react";

import { CATEGORIES, GARMENTS } from "@/content/garments";
import { canSize, formatMeasurement, scoreGarment } from "@/lib/fit";
import { cn, formatPrice } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { TechnicalFlat } from "@/components/garment/technical-flat";
import { useCart } from "@/context/cart-provider";
import { useFit } from "@/context/fit-provider";

/**
 * The capsule builder.
 *
 * WHAT IT IS FOR. A single-block genderless collection only makes sense if the
 * pieces work together, so the site has to let you assemble an outfit rather
 * than browse ten pieces in isolation. You pick one garment per layer and the
 * builder holds the whole set: sizes, total, and whether the layers actually
 * work over each other.
 *
 * THE LAYER CHECK IS THE REAL FEATURE. Layering fails for one reason — the outer
 * piece has less room than the inner piece needs. Because every garment here
 * publishes its chest measurement, that is checkable arithmetic: the outer
 * garment's chest must exceed the inner garment's chest by enough to move in.
 * So the builder can say "the coat is too close over that knit, size up" with a
 * number behind it, which no lookbook can do.
 *
 * Three slots, because that is the actual structure of getting dressed here:
 * something next to the skin, something over it, something on the legs.
 */

/** Minimum chest difference, in cm, for one layer to sit over another. */
const LAYER_CLEARANCE = 4;

const SLOTS = [
  {
    key: "base",
    label: "Base",
    note: "Next to the skin.",
    /** @param {import('@/content/garments').Garment} g */
    accepts: (g) => g.role === "top",
  },
  {
    key: "mid",
    label: "Layer",
    note: "Over the base. Optional.",
    accepts: (g) => g.role === "layering" && g.category !== "outerwear",
  },
  {
    key: "outer",
    label: "Outer",
    note: "The last thing on. Optional.",
    accepts: (g) => g.category === "outerwear",
  },
  {
    key: "bottom",
    label: "Bottom",
    note: "Drafted from the seat.",
    accepts: (g) => g.role === "bottom",
  },
];

export function CapsuleBuilder({ className }) {
  const { body, profile, hasProfile } = useFit();
  const { add } = useCart();

  /** @type {[Record<string, string | null>, Function]} */
  const [picked, setPicked] = useState({
    base: "block-tee",
    mid: null,
    outer: null,
    bottom: "plumb-line-trouser",
  });

  /** Resolve each slot to a garment and its recommended size. */
  const filled = useMemo(() => {
    /** @type {Record<string, {garment: any, size: string | null, chest: number} | null>} */
    const out = {};

    for (const slot of SLOTS) {
      const slug = picked[slot.key];
      const garment = slug ? GARMENTS.find((g) => g.slug === slug) : null;
      if (!garment) {
        out[slot.key] = null;
        continue;
      }

      const sizeable = hasProfile && canSize(body, garment.category);
      const score = sizeable ? scoreGarment(garment, body, profile.preference) : null;
      const size = score?.best ?? null;
      /* Fall back to the middle of the run so the capsule still totals and the
       * layer check still runs before anyone has measured. */
      const shownSize = size ?? garment.sizes[Math.floor(garment.sizes.length / 2)];

      out[slot.key] = {
        garment,
        size,
        shownSize,
        chest: garment.flat[shownSize]?.chest ?? 0,
      };
    }

    return out;
  }, [picked, body, profile.preference, hasProfile]);

  /**
   * Does each outer layer have room over the one beneath it?
   *
   * Only chest-governed pieces stack, so trousers are never in this chain.
   */
  const layerWarnings = useMemo(() => {
    const chain = ["base", "mid", "outer"]
      .map((key) => ({ key, ...(filled[key] ?? {}) }))
      .filter((entry) => entry.garment && entry.chest > 0);

    /** @type {{ over: string, under: string, gap: number }[]} */
    const warnings = [];

    for (let i = 1; i < chain.length; i += 1) {
      const under = chain[i - 1];
      const over = chain[i];
      const gap = Math.round((over.chest - under.chest) * 10) / 10;
      if (gap < LAYER_CLEARANCE) {
        warnings.push({ over: over.garment.name, under: under.garment.name, gap });
      }
    }

    return warnings;
  }, [filled]);

  const total = useMemo(
    () =>
      SLOTS.reduce((sum, slot) => {
        const entry = filled[slot.key];
        return entry ? sum + entry.garment.price : sum;
      }, 0),
    [filled],
  );

  const chosenCount = SLOTS.filter((s) => filled[s.key]).length;

  const addAll = () => {
    for (const slot of SLOTS) {
      const entry = filled[slot.key];
      if (entry) add(entry.garment.slug, entry.shownSize, 1);
    }
  };

  return (
    <div className={cn("grid gap-10 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-14", className)}>
      {/* The slots. */}
      <div className="flex flex-col gap-10">
        {SLOTS.map((slot) => {
          const options = GARMENTS.filter(slot.accepts);
          const entry = filled[slot.key];

          return (
            <fieldset key={slot.key}>
              <legend className="sr-only">{slot.label}</legend>

              <div className="flex items-baseline justify-between gap-4 border-b border-ink/20 pb-2">
                <p className="eyebrow text-ink">{slot.label}</p>
                <p className="font-mono text-[0.6875rem] text-slate">{slot.note}</p>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                {/* An explicit "none" for the optional layers, rather than
                  * expecting people to work out that clicking again deselects. */}
                {slot.key === "mid" || slot.key === "outer" ? (
                  <SlotOption
                    name={slot.key}
                    selected={!picked[slot.key]}
                    onSelect={() => setPicked((p) => ({ ...p, [slot.key]: null }))}
                    label="None"
                  />
                ) : null}

                {options.map((garment) => (
                  <SlotOption
                    key={garment.slug}
                    name={slot.key}
                    selected={picked[slot.key] === garment.slug}
                    onSelect={() => setPicked((p) => ({ ...p, [slot.key]: garment.slug }))}
                    label={garment.name}
                    price={garment.price}
                    slug={garment.slug}
                    size={entry?.garment.slug === garment.slug ? entry.size : null}
                  />
                ))}
              </div>
            </fieldset>
          );
        })}
      </div>

      {/* The running summary. */}
      <aside className="lg:sticky lg:top-24 lg:self-start">
        <div className="panel p-5 sm:p-6">
          <p className="eyebrow text-ink">The capsule</p>

          <ul className="mt-4 flex flex-col divide-y divide-rule">
            {SLOTS.map((slot) => {
              const entry = filled[slot.key];
              return (
                <li key={slot.key} className="flex items-baseline justify-between gap-3 py-2.5">
                  <span className="font-mono text-[0.6875rem] uppercase tracking-[0.12em] text-slate">
                    {slot.label}
                  </span>
                  {entry ? (
                    <span className="text-right">
                      <span className="block text-[0.875rem] leading-tight text-ink">
                        {entry.garment.name}
                      </span>
                      <span className="block font-mono text-[0.6875rem] tabular-nums text-slate">
                        {entry.size ? `Size ${entry.size}` : `Size ${entry.shownSize} — measure to confirm`}
                        {" · "}
                        {formatPrice(entry.garment.price)}
                      </span>
                    </span>
                  ) : (
                    <span className="font-mono text-[0.75rem] text-slate">—</span>
                  )}
                </li>
              );
            })}
          </ul>

          <div className="mt-4 flex items-baseline justify-between border-t border-ink/20 pt-4">
            <span className="eyebrow text-ink">{chosenCount} pieces</span>
            <span className="font-mono text-[1.0625rem] tabular-nums text-ink">
              {formatPrice(total)}
            </span>
          </div>

          <Button
            variant="solid"
            size="md"
            className="mt-5 w-full"
            onClick={addAll}
            disabled={chosenCount === 0}
          >
            Add capsule to bag
          </Button>

          {!hasProfile ? (
            <p className="mt-4 text-[0.8125rem] leading-relaxed text-slate">
              Sizes shown are the middle of the run.{" "}
              <a
                href="/fit"
                className="text-chalk underline decoration-chalk/40 underline-offset-4 hover:decoration-chalk"
              >
                Add your measurements
              </a>{" "}
              and every slot resizes to you.
            </p>
          ) : null}
        </div>

        {/* The layer check. Announced politely: changing a slot silently
          * flips this verdict for a sighted user, so a screen-reader user has
          * to be told the stack now works — or no longer does. */}
        <div
          className="mt-5 border border-rule bg-card p-5"
          aria-live="polite"
          aria-atomic="true"
        >
          <p className="eyebrow text-ink">Layer check</p>

          {layerWarnings.length === 0 ? (
            <p className="mt-2.5 text-[0.875rem] leading-relaxed text-slate">
              <span aria-hidden="true" className="mr-1.5 font-mono text-chalk">
                ✓
              </span>
              Each layer has at least {LAYER_CLEARANCE}cm over the one beneath
              it. This stack works.
            </p>
          ) : (
            <ul className="mt-2.5 flex flex-col gap-3">
              {layerWarnings.map((w) => (
                <li key={`${w.over}-${w.under}`} className="text-[0.875rem] leading-relaxed text-ink">
                  <span aria-hidden="true" className="mr-1.5 font-mono text-thread">
                    !
                  </span>
                  The {w.over} has only {formatMeasurement(w.gap, profile.unit)} over
                  the {w.under}. Size the {w.over} up, or drop a layer.
                </li>
              ))}
            </ul>
          )}
        </div>
      </aside>
    </div>
  );
}

/**
 * One selectable garment in a slot.
 *
 * A real radio input under a styled label, so the group is arrow-key navigable
 * and the selection is announced — the behaviour a div with an onClick loses.
 */
function SlotOption({ name, selected, onSelect, label, price, slug, size }) {
  return (
    <label
      className={cn(
        "group relative flex cursor-pointer flex-col border p-2.5 transition-colors duration-200 ease-draft",
        selected ? "border-ink bg-ink/[0.04]" : "border-rule bg-card hover:border-ink/40",
      )}
    >
      <input
        type="radio"
        checked={selected}
        onChange={onSelect}
        className="sr-only"
        name={`capsule-${name}`}
      />

      {slug ? (
        <span className="draft-grid flex aspect-square items-center justify-center p-2 text-ink">
          <TechnicalFlat slug={slug} />
        </span>
      ) : (
        <span className="flex aspect-square items-center justify-center font-mono text-[0.6875rem] uppercase tracking-[0.12em] text-slate">
          None
        </span>
      )}

      <span className="mt-2 flex items-baseline justify-between gap-1.5">
        <span className="font-mono text-[0.6875rem] uppercase leading-tight tracking-[0.08em] text-ink">
          {label}
        </span>
        {/* Selected state carries a glyph as well as the border and fill. */}
        <span aria-hidden="true" className={cn("font-mono text-[0.75rem]", selected ? "text-chalk" : "text-transparent")}>
          ▪
        </span>
      </span>

      {price ? (
        <span className="mt-0.5 font-mono text-[0.6875rem] tabular-nums text-slate">
          {formatPrice(price)}
          {size ? ` · ${size}` : ""}
        </span>
      ) : null}
    </label>
  );
}
