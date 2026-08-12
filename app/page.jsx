import Link from "next/link";

import { GARMENTS, getFeatured } from "@/content/garments";
import { Button } from "@/components/ui/button";
import { GarmentCard } from "@/components/garment/garment-card";
import { TechnicalFlat } from "@/components/garment/technical-flat";

/**
 * Home.
 *
 * THE ARGUMENT THIS PAGE MAKES. A genderless brand has to answer one question
 * immediately — if there is no menswear and no womenswear, how do I know what
 * fits? So the hero is not a mood image, it is the answer: a technical flat with
 * its measurements called out, and a single number to enter.
 *
 * Every claim on this page is checkable against `content/garments.js`. Nothing
 * is asserted that the collection does not actually do.
 */

export default function HomePage() {
  const featured = getFeatured();
  const sizeCount = GARMENTS[0].sizes.length;

  return (
    <>
      {/* Hero. */}
      <section className="border-b border-rule">
        <div className="container grid gap-10 py-14 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-16 lg:py-24">
          <div>
            <p className="eyebrow">One block · every body</p>

            <h1 className="mt-5 font-display text-display-lg uppercase text-ink">
              We size by
              <br />
              measurement,
              <br />
              <span className="text-chalk">not by gender.</span>
            </h1>

            <p className="mt-7 max-w-prose text-[1.0625rem] leading-relaxed text-slate">
              One catalogue. One size run, XS to 3XL. Every garment&rsquo;s full
              measurement in every size, printed on the page rather than buried
              in a size guide — because a label is a shorthand and a measurement
              is a fact.
            </p>

            <div className="mt-9 flex flex-wrap gap-3">
              <Button href="/fit" variant="solid" size="lg">
                Find your measurements
              </Button>
              <Button href="/collection" variant="outline" size="lg">
                See the collection
              </Button>
            </div>

            {/* The house facts, as a title block. */}
            <dl className="mt-12 grid max-w-lg grid-cols-3 gap-4 border-t border-rule pt-6">
              <div>
                <dt className="font-mono text-[0.625rem] uppercase tracking-[0.16em] text-slate">
                  Size run
                </dt>
                <dd className="mt-1 font-mono text-[1.0625rem] tabular-nums text-ink">
                  {sizeCount}
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[0.625rem] uppercase tracking-[0.16em] text-slate">
                  Pieces
                </dt>
                <dd className="mt-1 font-mono text-[1.0625rem] tabular-nums text-ink">
                  {GARMENTS.length}
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[0.625rem] uppercase tracking-[0.16em] text-slate">
                  Gendered lines
                </dt>
                <dd className="mt-1 font-mono text-[1.0625rem] tabular-nums text-ink">0</dd>
              </div>
            </dl>
          </div>

          {/* The hero flat, annotated the way a pattern is. */}
          <figure className="draft-grid relative aspect-[4/5] border border-rule bg-card">
            <div className="absolute inset-0 flex items-center justify-center p-10 text-ink sm:p-16">
              <TechnicalFlat slug="block-tee" title="Technical flat of the Block Tee" />
            </div>

            {/* Dimension callouts. Decorative to a screen reader — the same
              * numbers are in the measurement table on the product page. */}
            <span
              aria-hidden="true"
              className="absolute left-4 top-4 border border-rule bg-card px-2 py-1 dimension"
            >
              Chest 112cm
            </span>
            <span
              aria-hidden="true"
              className="absolute bottom-4 right-4 border border-rule bg-card px-2 py-1 dimension"
            >
              Length 70cm
            </span>
            <span
              aria-hidden="true"
              className="writing-vertical absolute bottom-4 left-4 font-mono text-[0.625rem] uppercase tracking-[0.16em] text-slate"
            >
              Block Tee · size M
            </span>
          </figure>
        </div>
      </section>

      {/* The three-step argument. */}
      <section className="section border-b border-rule">
        <div className="container">
          <p className="eyebrow">How this works</p>

          <ol className="mt-8 grid gap-8 md:grid-cols-3 md:gap-10">
            {[
              {
                n: "01",
                h: "Measure once",
                p: "Chest for anything worn on the upper body, seat for trousers. Two numbers, taken with a tape, kept on your own device and sent nowhere.",
              },
              {
                n: "02",
                h: "We compare, not guess",
                p: "Every garment publishes its flat measurements. Your size is the one whose ease — garment minus body — lands closest to what the pattern was drafted with.",
              },
              {
                n: "03",
                h: "See the working",
                p: "You get the whole table, not a verdict. How much room each size gives, what the next one up changes, and why we picked the one we did.",
              },
            ].map((step) => (
              <li key={step.n} className="border-t border-ink/20 pt-5">
                <p className="font-mono text-[0.6875rem] tabular-nums text-chalk">{step.n}</p>
                <h2 className="mt-3 font-display text-[1.25rem] uppercase leading-tight tracking-tight text-ink">
                  {step.h}
                </h2>
                <p className="mt-3 text-[0.9375rem] leading-relaxed text-slate">{step.p}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Featured pieces. */}
      <section className="section border-b border-rule">
        <div className="container">
          <div className="flex flex-wrap items-baseline justify-between gap-4">
            <h2 className="font-display text-display-sm uppercase text-ink">The block</h2>
            <Link
              href="/collection"
              className="font-mono text-label uppercase text-slate underline decoration-rule underline-offset-4 transition-colors hover:text-ink hover:decoration-ink"
            >
              All {GARMENTS.length} pieces
            </Link>
          </div>

          <p className="mt-4 max-w-prose text-[0.9375rem] leading-relaxed text-slate">
            Every piece here is drafted from the same block, which is why knowing
            your size in one tells you something real about the others.
          </p>

          <ul className="mt-10 grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((garment) => (
              <li key={garment.slug}>
                <GarmentCard garment={garment} />
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* The capsule pitch. */}
      <section className="section">
        <div className="container grid gap-10 lg:grid-cols-[1fr_1fr] lg:items-center lg:gap-16">
          <div>
            <p className="eyebrow">Capsule builder</p>
            <h2 className="mt-5 font-display text-display-md uppercase text-ink">
              Layers that
              <br />
              actually go
              <br />
              over each other.
            </h2>
            <p className="mt-6 max-w-prose text-[1.0625rem] leading-relaxed text-slate">
              Layering fails for exactly one reason: the outer piece has less room
              than the inner piece needs. Because every garment here publishes its
              chest measurement, that is arithmetic — so the builder tells you
              when a coat is too close over a knit, with the number behind it.
            </p>
            <Button href="/capsule" variant="outline" size="lg" className="mt-8">
              Build a capsule
            </Button>
          </div>

          <div className="draft-grid grid grid-cols-3 gap-3 border border-rule bg-card p-6">
            {["block-tee", "counterweight-knit", "carry-coat"].map((slug) => (
              <div key={slug} className="flex aspect-[3/4] items-center justify-center text-ink">
                <TechnicalFlat slug={slug} />
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
