import Link from "next/link";
import { notFound } from "next/navigation";

import { CATEGORIES, GARMENTS, getGarment } from "@/content/garments";
import { formatPrice } from "@/lib/utils";
import { TechnicalFlat } from "@/components/garment/technical-flat";
import { GarmentPurchase } from "@/components/garment/garment-purchase";

/**
 * A garment.
 *
 * The page is a server component so the copy, the spec and the measurement
 * table are all in the initial HTML — they are facts about the garment and do
 * not depend on who is looking. Only the buying panel is client-side, because
 * only the recommendation depends on the wearer.
 *
 * All ten routes are generated at build time; there is a fixed catalogue and
 * nothing here needs a request.
 */

export function generateStaticParams() {
  return GARMENTS.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const garment = getGarment(slug);
  if (!garment) return { title: "Not found" };

  const range = `${garment.flat[garment.sizes[0]].chest || garment.flat[garment.sizes[0]].hip}–${
    garment.flat[garment.sizes[garment.sizes.length - 1]].chest ||
    garment.flat[garment.sizes[garment.sizes.length - 1]].hip
  }cm`;

  return {
    title: garment.name,
    description: `${garment.line} ${garment.description} Cut XS to 3XL, ${range} at the governing measurement, with the full measurement table published.`,
    openGraph: {
      title: `${garment.name} · PLUMB`,
      description: garment.line,
    },
  };
}

export default async function GarmentPage({ params }) {
  const { slug } = await params;
  const garment = getGarment(slug);
  if (!garment) notFound();

  const category = CATEGORIES.find((c) => c.key === garment.category);
  /* Related pieces: same layer role, so the suggestion is functional rather
   * than "you may also like". */
  const related = GARMENTS.filter(
    (g) => g.slug !== garment.slug && g.role === garment.role,
  ).slice(0, 3);

  return (
    <div className="container py-10 lg:py-14">
      {/* Breadcrumb. */}
      <nav aria-label="Breadcrumb" className="mb-8">
        <ol className="flex flex-wrap items-center gap-2 font-mono text-[0.6875rem] uppercase tracking-[0.12em] text-slate">
          <li>
            <Link href="/collection" className="transition-colors hover:text-ink">
              Collection
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li className="text-ink">{garment.name}</li>
        </ol>
      </nav>

      <div className="grid gap-10 lg:grid-cols-[1fr_1fr] lg:gap-16">
        {/* The flat. */}
        <div className="lg:sticky lg:top-24 lg:self-start">
          <figure className="draft-grid relative aspect-[4/5] border border-rule bg-card">
            <div className="absolute inset-0 flex items-center justify-center p-10 text-ink sm:p-14">
              <TechnicalFlat
                slug={garment.slug}
                title={`Technical flat of the ${garment.name}`}
              />
            </div>
            <figcaption className="absolute bottom-3 left-3 font-mono text-[0.625rem] uppercase tracking-[0.16em] text-slate">
              Technical flat · not to scale
            </figcaption>
          </figure>

          <p className="mt-4 max-w-prose text-[0.8125rem] leading-relaxed text-slate">
            We draw the garment rather than photograph it on a body. A photograph
            tells you how a piece fits one person, which is the claim this house
            refuses to make; a flat shows the garment&rsquo;s own shape.
          </p>
        </div>

        {/* The detail. */}
        <div>
          <header>
            <p className="eyebrow">{category?.label}</p>
            <h1 className="mt-4 font-display text-display-md uppercase text-ink">
              {garment.name}
            </h1>
            <p className="mt-3 text-[1.0625rem] leading-relaxed text-slate">{garment.line}</p>
            <p className="mt-5 font-mono text-[1.25rem] tabular-nums text-ink">
              {formatPrice(garment.price)}
            </p>
          </header>

          <p className="mt-7 max-w-prose text-[1rem] leading-relaxed text-ink">
            {garment.description}
          </p>

          <hr className="rule-line my-8" />

          <GarmentPurchase garment={garment} />

          {/* Spec. The title block of the drawing. */}
          <section aria-labelledby="spec-heading" className="mt-16 border-t border-ink/20 pt-10">
            <h2 id="spec-heading" className="font-display text-display-sm uppercase text-ink">
              Specification
            </h2>

            <dl className="mt-6 divide-y divide-rule">
              {[
                { k: "Composition", v: garment.composition },
                { k: "Weight", v: `${garment.gsm} gsm` },
                { k: "Mill", v: garment.mill },
                { k: "Finish", v: garment.finish },
                {
                  k: "Drafted ease",
                  /* Named after the measurement that actually governs this
                   * category — trousers are drafted from the seat, and calling
                   * their ease a chest figure would be simply false. */
                  v: `${garment.ease}cm at the ${garment.category === "trousers" ? "seat" : "chest"}`,
                },
                { k: "Size run", v: garment.sizes.join(" · ") },
              ].map((row) => (
                <div key={row.k} className="grid gap-1 py-3.5 sm:grid-cols-[10rem_1fr] sm:gap-4">
                  <dt className="font-mono text-[0.6875rem] uppercase tracking-[0.12em] text-slate">
                    {row.k}
                  </dt>
                  <dd className="font-mono text-spec text-ink">{row.v}</dd>
                </div>
              ))}
            </dl>

            <h3 className="mt-10 eyebrow text-ink">How it is made</h3>
            <p className="mt-3 max-w-prose text-[0.9375rem] leading-relaxed text-slate">
              {garment.construction}
            </p>

            <h3 className="mt-8 eyebrow text-ink">Care</h3>
            <ol className="mt-3 flex flex-col gap-1.5">
              {garment.care.map((step, i) => (
                <li key={step} className="flex gap-3 font-mono text-spec text-slate">
                  <span className="tabular-nums text-chalk">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  {step}
                </li>
              ))}
            </ol>
          </section>
        </div>
      </div>

      {/* Related, by function. */}
      {related.length > 0 ? (
        <section aria-labelledby="related-heading" className="mt-24 border-t border-rule pt-12">
          <h2 id="related-heading" className="font-display text-display-sm uppercase text-ink">
            {garment.role === "layering"
              ? "Other layers"
              : garment.role === "bottom"
                ? "Other bottoms"
                : "Other tops"}
          </h2>
          <ul className="mt-8 grid grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-3">
            {related.map((g) => (
              <li key={g.slug}>
                <Link href={`/collection/${g.slug}`} className="group flex flex-col">
                  <span className="draft-grid flex aspect-[4/5] items-center justify-center border border-rule bg-card p-8 text-ink">
                    <TechnicalFlat slug={g.slug} />
                  </span>
                  <span className="mt-3 flex items-baseline justify-between gap-3">
                    <span className="font-display text-[0.9375rem] uppercase leading-tight tracking-tight text-ink group-hover:text-chalk">
                      {g.name}
                    </span>
                    <span className="font-mono text-spec tabular-nums text-slate">
                      {formatPrice(g.price)}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
