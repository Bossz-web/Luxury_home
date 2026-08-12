"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";

import { formatMeasurement } from "@/lib/fit";
import { cn, formatPrice } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { TechnicalFlat } from "@/components/garment/technical-flat";
import { useCart } from "@/context/cart-provider";
import { useFit } from "@/context/fit-provider";

/**
 * The bag, as a drawer.
 *
 * WHY EACH LINE REPEATS THE MEASUREMENT. This is the last moment before payment
 * where a size can be corrected, and "M" alone is exactly the information that
 * causes the return. Printing the actual chest or seat measurement of the size
 * in the bag lets someone catch the mistake against a garment they already own.
 *
 * DIALOG BEHAVIOUR. `role="dialog"` with `aria-modal`, focus moved in on open,
 * Escape closes, and focus is returned to whatever opened it. Background scroll
 * is locked while it is open, because a scrolling page behind a drawer is how
 * people lose their place.
 */

export function CartDrawer() {
  const { items, count, subtotal, open, setOpen, remove, setQty } = useCart();
  const { profile } = useFit();

  const panelRef = useRef(null);
  const closeRef = useRef(null);
  const restoreTo = useRef(null);

  /* Remember what had focus, move focus into the drawer, restore on close. */
  useEffect(() => {
    if (open) {
      restoreTo.current = document.activeElement;
      closeRef.current?.focus();
    } else if (restoreTo.current instanceof HTMLElement) {
      restoreTo.current.focus();
      restoreTo.current = null;
    }
  }, [open]);

  /* Removing a line unmounts the control that was just activated, and the
   * browser's answer to that is to drop focus onto <body> — which inside an
   * open modal means the next Tab starts from the top of a page the user
   * cannot see. So whenever the line count changes and focus has fallen
   * outside the panel, put it back on Close. */
  useEffect(() => {
    if (!open) return;
    const panel = panelRef.current;
    if (panel && !panel.contains(document.activeElement)) {
      closeRef.current?.focus();
    }
  }, [items.length, open]);

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        setOpen(false);
        return;
      }

      /* Keep Tab inside the panel — a modal you can tab out of behind is not
       * modal, and a keyboard user ends up interacting with a hidden page. */
      if (e.key !== "Tab") return;
      const focusable = panelRef.current?.querySelectorAll(
        'a[href], button:not([disabled]), input, select, [tabindex]:not([tabindex="-1"])',
      );
      if (!focusable || focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, setOpen]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50">
      {/* Scrim. A button so it is reachable and labelled, not a bare div. */}
      <button
        type="button"
        aria-label="Close bag"
        onClick={() => setOpen(false)}
        className="absolute inset-0 animate-fade-in bg-ink/35"
      />

      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="bag-heading"
        className="absolute right-0 top-0 flex h-full w-full max-w-md animate-slide-in flex-col border-l border-rule bg-paper"
      >
        <div className="flex items-center justify-between border-b border-rule px-5 py-4">
          <h2 id="bag-heading" className="font-display text-[1.0625rem] uppercase tracking-tight text-ink">
            Bag
            <span className="ml-2 font-mono text-[0.75rem] tabular-nums text-slate">
              {count}
            </span>
          </h2>
          <button
            ref={closeRef}
            type="button"
            onClick={() => setOpen(false)}
            className="border border-transparent px-2 py-1 font-mono text-label uppercase text-slate transition-colors hover:border-rule hover:text-ink"
          >
            Close
          </button>
        </div>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
            <p className="text-[0.9375rem] text-ink">Nothing in the bag yet.</p>
            <Button href="/collection" variant="outline" size="sm" onClick={() => setOpen(false)}>
              See the collection
            </Button>
          </div>
        ) : (
          <>
            <ul className="flex-1 divide-y divide-rule overflow-y-auto px-5">
              {items.map((item) => {
                const governing = item.garment.category === "trousers" ? "hip" : "chest";
                const value = item.flat?.[governing];

                return (
                  <li key={`${item.slug}-${item.size}`} className="flex gap-4 py-5">
                    <Link
                      href={`/collection/${item.slug}`}
                      onClick={() => setOpen(false)}
                      className="draft-grid flex h-24 w-20 shrink-0 items-center justify-center border border-rule bg-card p-2 text-ink"
                    >
                      <TechnicalFlat slug={item.slug} />
                    </Link>

                    <div className="flex min-w-0 flex-1 flex-col">
                      <div className="flex items-baseline justify-between gap-3">
                        <Link
                          href={`/collection/${item.slug}`}
                          onClick={() => setOpen(false)}
                          className="font-display text-[0.9375rem] uppercase leading-tight tracking-tight text-ink hover:text-chalk"
                        >
                          {item.garment.name}
                        </Link>
                        <span className="font-mono text-spec tabular-nums text-ink">
                          {formatPrice(item.lineTotal)}
                        </span>
                      </div>

                      {/* The size, with the measurement behind it. */}
                      <p className="mt-1 font-mono text-[0.6875rem] tabular-nums text-slate">
                        Size {item.size}
                        {typeof value === "number" && value > 0
                          ? ` · ${governing === "hip" ? "seat" : "chest"} ${formatMeasurement(value, profile.unit)}`
                          : ""}
                      </p>

                      <div className="mt-3 flex items-center justify-between gap-3">
                        <div className="flex items-center border border-rule">
                          <button
                            type="button"
                            onClick={() => setQty(item.slug, item.size, item.qty - 1)}
                            className="h-8 w-8 font-mono text-ink transition-colors hover:bg-ink/5"
                            aria-label={`Reduce quantity of ${item.garment.name} size ${item.size}`}
                          >
                            −
                          </button>
                          <span
                            aria-live="polite"
                            className="w-8 text-center font-mono text-spec tabular-nums text-ink"
                          >
                            {item.qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => setQty(item.slug, item.size, item.qty + 1)}
                            className="h-8 w-8 font-mono text-ink transition-colors hover:bg-ink/5"
                            aria-label={`Increase quantity of ${item.garment.name} size ${item.size}`}
                          >
                            +
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => remove(item.slug, item.size)}
                          className="font-mono text-[0.6875rem] uppercase tracking-[0.12em] text-slate underline decoration-rule underline-offset-4 transition-colors hover:text-ink hover:decoration-ink"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>

            <div className="border-t border-rule px-5 py-5">
              <div className="flex items-baseline justify-between">
                <span className="eyebrow text-ink">Subtotal</span>
                <span className="font-mono text-[1.0625rem] tabular-nums text-ink">
                  {formatPrice(subtotal)}
                </span>
              </div>
              <p className="mt-1.5 font-mono text-[0.6875rem] text-slate">
                Shipping and duties calculated at checkout.
              </p>
              <Button
                href="/checkout"
                variant="solid"
                size="md"
                className="mt-4 w-full"
                onClick={() => setOpen(false)}
              >
                Checkout
              </Button>
              <Button
                href="/cart"
                variant="quiet"
                size="sm"
                className="mt-1.5 w-full"
                onClick={() => setOpen(false)}
              >
                View full bag
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
