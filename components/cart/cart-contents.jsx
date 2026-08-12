"use client";

import Link from "next/link";

import { formatMeasurement } from "@/lib/fit";
import { formatPrice } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { TechnicalFlat } from "@/components/garment/technical-flat";
import { useCart } from "@/context/cart-provider";
import { useFit } from "@/context/fit-provider";

/**
 * The full bag.
 *
 * The drawer is for glancing; this is for checking. Same lines, more room, and
 * each one prints the governing measurement of the size chosen — the last cheap
 * chance to catch a sizing mistake before it becomes a return.
 */
export function CartContents() {
  const { items, subtotal, hydrated, remove, setQty } = useCart();
  const { profile } = useFit();

  /* Render nothing definitive until storage has been read, or an empty bag
   * flashes for someone who has items. */
  if (!hydrated) {
    return <div aria-hidden="true" className="h-64" />;
  }

  if (items.length === 0) {
    return (
      <div className="panel p-10 text-center">
        <p className="font-display text-[1.25rem] uppercase tracking-tight text-ink">
          Your bag is empty
        </p>
        <p className="mx-auto mt-3 max-w-prose text-[0.9375rem] leading-relaxed text-slate">
          Ten pieces, one size run, every measurement published.
        </p>
        <Button href="/collection" variant="solid" size="md" className="mt-6">
          See the collection
        </Button>
      </div>
    );
  }

  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-16">
      <ul className="divide-y divide-rule border-y border-rule">
        {items.map((item) => {
          const governing = item.garment.category === "trousers" ? "hip" : "chest";
          const value = item.flat?.[governing];

          return (
            <li key={`${item.slug}-${item.size}`} className="flex gap-5 py-6">
              <Link
                href={`/collection/${item.slug}`}
                className="draft-grid flex h-32 w-24 shrink-0 items-center justify-center border border-rule bg-card p-3 text-ink"
              >
                <TechnicalFlat slug={item.slug} />
              </Link>

              <div className="flex min-w-0 flex-1 flex-col">
                <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                  <Link
                    href={`/collection/${item.slug}`}
                    className="font-display text-[1.0625rem] uppercase leading-tight tracking-tight text-ink hover:text-chalk"
                  >
                    {item.garment.name}
                  </Link>
                  <span className="font-mono text-[0.9375rem] tabular-nums text-ink">
                    {formatPrice(item.lineTotal)}
                  </span>
                </div>

                <p className="mt-1 text-[0.875rem] text-slate">{item.garment.line}</p>

                {/* Size with the measurement behind it. */}
                <dl className="mt-3 flex flex-wrap gap-x-5 gap-y-1 font-mono text-[0.6875rem]">
                  <div className="flex gap-1.5">
                    <dt className="uppercase tracking-[0.12em] text-slate">Size</dt>
                    <dd className="tabular-nums text-ink">{item.size}</dd>
                  </div>
                  {typeof value === "number" && value > 0 ? (
                    <div className="flex gap-1.5">
                      <dt className="uppercase tracking-[0.12em] text-slate">
                        {governing === "hip" ? "Seat" : "Chest"}
                      </dt>
                      <dd className="tabular-nums text-ink">
                        {formatMeasurement(value, profile.unit)}
                      </dd>
                    </div>
                  ) : null}
                  <div className="flex gap-1.5">
                    <dt className="uppercase tracking-[0.12em] text-slate">Each</dt>
                    <dd className="tabular-nums text-ink">{formatPrice(item.garment.price)}</dd>
                  </div>
                </dl>

                <div className="mt-4 flex items-center justify-between gap-4">
                  <div className="flex items-center border border-rule">
                    <button
                      type="button"
                      onClick={() => setQty(item.slug, item.size, item.qty - 1)}
                      className="h-9 w-9 font-mono text-ink transition-colors hover:bg-ink/5"
                      aria-label={`Reduce quantity of ${item.garment.name} size ${item.size}`}
                    >
                      −
                    </button>
                    <span
                      aria-live="polite"
                      className="w-9 text-center font-mono text-spec tabular-nums text-ink"
                    >
                      {item.qty}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQty(item.slug, item.size, item.qty + 1)}
                      className="h-9 w-9 font-mono text-ink transition-colors hover:bg-ink/5"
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

      <aside className="lg:sticky lg:top-24 lg:self-start">
        <div className="panel p-6">
          <p className="eyebrow text-ink">Summary</p>

          <dl className="mt-5 flex flex-col gap-2.5 font-mono text-spec">
            <div className="flex justify-between">
              <dt className="text-slate">Subtotal</dt>
              <dd className="tabular-nums text-ink">{formatPrice(subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate">Shipping</dt>
              <dd className="text-ink">Calculated at checkout</dd>
            </div>
          </dl>

          <Button href="/checkout" variant="solid" size="md" className="mt-6 w-full">
            Checkout
          </Button>

          <p className="mt-5 border-t border-rule pt-4 text-[0.8125rem] leading-relaxed text-slate">
            Sixty days to return anything unworn. If a piece did not fit the way
            the table said it would, tell us the measurement you took — that is
            how the pattern gets corrected.
          </p>
        </div>
      </aside>
    </div>
  );
}
