import Link from "next/link";

import { CATEGORIES } from "@/content/garments";

/**
 * The footer.
 *
 * Set as a spec block: the house facts in a monospaced column, the way a garment
 * label or a technical drawing's title block reads. The one place on the site
 * where the size run is printed in full, because it is a claim the brand makes
 * rather than a filter.
 */

const HOUSE = [
  { href: "/about", label: "The house" },
  { href: "/fit", label: "Fit finder" },
  { href: "/capsule", label: "Capsule builder" },
];

const TERMS = [
  { href: "/about#measuring", label: "How to measure" },
  { href: "/about#returns", label: "Returns" },
  { href: "/about#care", label: "Care" },
];

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-rule bg-card">
      <div className="container py-14 lg:py-20">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_repeat(3,1fr)]">
          <div>
            <p className="flex items-baseline gap-2 font-display text-[1.125rem] uppercase leading-none tracking-[0.12em] text-ink">
              <span aria-hidden="true" className="font-mono text-[0.875rem] text-chalk">
                ⌷
              </span>
              PLUMB
            </p>
            <p className="mt-4 max-w-[38ch] text-[0.9375rem] leading-relaxed text-slate">
              One block, every body. We publish the measurement of every garment
              in every size, because a size label is a shorthand and a
              measurement is a fact.
            </p>
          </div>

          <nav aria-label="Collection">
            <p className="eyebrow text-ink">Collection</p>
            <ul className="mt-4 flex flex-col gap-2.5">
              {CATEGORIES.map((c) => (
                <li key={c.key}>
                  <Link
                    href="/collection"
                    className="text-[0.875rem] text-slate transition-colors hover:text-ink"
                  >
                    {c.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="House">
            <p className="eyebrow text-ink">House</p>
            <ul className="mt-4 flex flex-col gap-2.5">
              {HOUSE.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className="text-[0.875rem] text-slate transition-colors hover:text-ink"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Practical">
            <p className="eyebrow text-ink">Practical</p>
            <ul className="mt-4 flex flex-col gap-2.5">
              {TERMS.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className="text-[0.875rem] text-slate transition-colors hover:text-ink"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        {/* Title block — the strip at the corner of a technical drawing. */}
        <dl className="mt-14 grid gap-y-3 border-t border-rule pt-6 font-mono text-[0.6875rem] sm:grid-cols-3">
          <div className="flex gap-2">
            <dt className="uppercase tracking-[0.12em] text-slate">Size run</dt>
            <dd className="tabular-nums text-ink">XS–3XL, one run</dd>
          </div>
          <div className="flex gap-2">
            <dt className="uppercase tracking-[0.12em] text-slate">Measured</dt>
            <dd className="tabular-nums text-ink">Flat, in centimetres</dd>
          </div>
          <div className="flex gap-2">
            <dt className="uppercase tracking-[0.12em] text-slate">Returns</dt>
            <dd className="tabular-nums text-ink">60 days, unworn</dd>
          </div>
        </dl>

        <p className="mt-6 font-mono text-[0.6875rem] text-slate">
          © {new Date().getFullYear()} PLUMB. A demonstration project — nothing
          here is for sale.
        </p>
      </div>
    </footer>
  );
}
