import Link from "next/link";

import { CATEGORIES, GARMENTS, SIZE_RUN } from "@/content/garments";
import { Button } from "@/components/ui/button";

export const metadata = {
  title: "The house",
  description:
    "Why PLUMB has one catalogue instead of two, how the sizing arithmetic works, how to take your own measurements, and what the returns and care policies actually say.",
};

/**
 * The house page.
 *
 * WHY THIS PAGE EXISTS. The premise of the brand — that a size label is a
 * shorthand and a measurement is a fact — is an argument, and an argument needs
 * somewhere to be made at length. Everywhere else on the site the reasoning is
 * compressed into a caption.
 *
 * ANCHORS. `#measuring`, `#returns` and `#care` are linked from the footer, so
 * those three ids are part of this page's contract and must not be renamed
 * without changing `components/layout/site-footer.jsx`.
 */

/** The three claims, printed as a title block under the heading. */
const FACTS = [
  { k: "Catalogue", v: "One" },
  { k: "Size run", v: `${SIZE_RUN[0].key}–${SIZE_RUN[SIZE_RUN.length - 1].key}` },
  { k: "Pieces", v: String(GARMENTS.length) },
  { k: "Gendered lines", v: "0" },
];

const CARE = [
  {
    k: "Wash cold, inside out",
    v: "Thirty degrees or below. Heat is what shrinks a garment and what breaks the elastane in a waistband; almost every piece that comes back a size smaller came back out of a hot wash.",
  },
  {
    k: "Do not tumble dry",
    v: "A dryer is a shrinking machine. Every measurement published on this site is the garment as it leaves the table, and a tumble dry is the fastest way to make those numbers wrong.",
  },
  {
    k: "Dry flat, in shape",
    v: "Knitwear especially: hung wet, a heavy knit grows through the shoulder and never fully comes back. Lay it out and square the side seams while it is damp.",
  },
  {
    k: "Press on the reverse",
    v: "A warm iron on the inside face, no steam on the knits. Pressing the right side of a heavy cotton flattens the surface and it reads as shine.",
  },
];

export default function AboutPage() {
  return (
    <div className="container py-12 lg:py-16">
      <header className="max-w-3xl">
        <p className="eyebrow">The house</p>
        <h1 className="mt-5 font-display text-display-md uppercase text-ink">
          A size label
          <br />
          is a rumour.
        </h1>
        <p className="mt-6 max-w-prose text-[1.0625rem] leading-relaxed text-slate">
          A medium is not a measurement. It is one brand&rsquo;s guess about one
          imagined body, and it moves between houses, between seasons and between
          the two halves of the same shop. PLUMB is built on the opposite
          premise: publish the numbers, let people compare them to themselves,
          and the label becomes what it should always have been — a filing
          convenience.
        </p>
      </header>

      {/* Title block. */}
      <dl className="mt-10 grid gap-y-4 border-y border-rule py-6 font-mono text-[0.75rem] sm:grid-cols-4">
        {FACTS.map((f) => (
          <div key={f.k} className="flex flex-col gap-1.5">
            <dt className="uppercase tracking-[0.12em] text-slate">{f.k}</dt>
            <dd className="text-[1.25rem] tabular-nums leading-none text-ink">{f.v}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-14 grid gap-14 lg:grid-cols-[minmax(0,1fr)_18rem] lg:gap-20">
        <div className="flex flex-col gap-14">
          {/* The argument. */}
          <section aria-labelledby="premise-heading">
            <h2 id="premise-heading" className="font-display text-display-sm uppercase text-ink">
              One block, every body
            </h2>
            <div className="mt-5 flex flex-col gap-5 text-[1rem] leading-relaxed text-slate">
              <p className="max-w-prose">
                Most clothing is drafted twice. A pattern is cut for one
                stereotyped body, then a second pattern is cut for another, and
                the two are sold in different rooms under different names. The
                split is a merchandising decision that has hardened into an
                assumption about who a garment is for.
              </p>
              <p className="max-w-prose">
                Every piece here comes off a single block, graded across seven
                sizes, and the whole range sits in one catalogue. That is not a
                statement about identity so much as a statement about pattern
                cutting: a chest is a circumference, and a circumference does not
                need a category. What a body needs from a garment is room in the
                right places, and room is measurable.
              </p>
              <p className="max-w-prose">
                The practical consequence is that the size that fits you is often
                not the letter you expect, and that it is not the same letter
                across the collection. A tee drafted with 16cm of ease and a coat
                drafted with 30cm will not land on the same size for the same
                person. The site does that arithmetic in front of you rather
                than hiding it behind a chart.
              </p>
            </div>
          </section>

          {/* How the recommendation is produced. */}
          <section aria-labelledby="ease-heading" className="border-t border-rule pt-10">
            <h2 id="ease-heading" className="font-display text-display-sm uppercase text-ink">
              How the sizing works
            </h2>
            <p className="mt-5 max-w-prose text-[1rem] leading-relaxed text-slate">
              There is no model and no machine learning here — it is subtraction,
              done consistently. The word for the result is <em>ease</em>.
            </p>

            <ol className="mt-6 flex flex-col gap-5">
              {[
                {
                  h: "Ease is the garment minus the body",
                  p: "A jacket measuring 112cm around the chest, worn by someone measuring 96cm, gives 16cm of ease. Ease is the whole of fit: with none, the garment cannot close; with too much, it hangs off the shoulder point.",
                },
                {
                  h: "Every piece has a target ease",
                  p: "The cutter drafts each garment with an intended amount of room — closer through a knit, generous through outerwear because it has to go over the knit. That target is published on each garment page as its drafted ease.",
                },
                {
                  h: "Your preference shifts the target",
                  p: "Close takes 5cm off it, relaxed adds 6cm. This is why two people with the same chest can both be given a correct and different answer, and why the recommendation is a reading rather than a verdict.",
                },
                {
                  h: "The closest size wins, ties go up",
                  p: "We compare the target against every size in the run and take the smallest drift. When two sizes are equally far away we recommend the larger, because a garment that is slightly roomy can be worn and one that is slightly tight cannot.",
                },
              ].map((step, i) => (
                <li key={step.h} className="flex gap-4">
                  <span
                    aria-hidden="true"
                    className="mt-0.5 shrink-0 font-mono text-[0.75rem] tabular-nums text-chalk"
                  >
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <p className="font-display text-[1.0625rem] uppercase leading-tight tracking-tight text-ink">
                      {step.h}
                    </p>
                    <p className="mt-1.5 max-w-prose text-[0.9375rem] leading-relaxed text-slate">
                      {step.p}
                    </p>
                  </div>
                </li>
              ))}
            </ol>

            <p className="mt-8 max-w-prose border-l-2 border-rule pl-4 text-[0.9375rem] leading-relaxed text-slate">
              All of it runs in your browser. There is no account on this site,
              your measurements are never sent to a server, and clearing them
              from the{" "}
              <Link
                href="/fit"
                className="text-chalk underline decoration-chalk/40 underline-offset-4 hover:decoration-chalk"
              >
                fit finder
              </Link>{" "}
              really does delete them.
            </p>
          </section>

          {/* Measuring — linked from the footer as #measuring. */}
          <section aria-labelledby="measuring-heading" id="measuring" className="scroll-mt-28 border-t border-rule pt-10">
            <h2 id="measuring-heading" className="font-display text-display-sm uppercase text-ink">
              How to measure
            </h2>
            <p className="mt-5 max-w-prose text-[1rem] leading-relaxed text-slate">
              Only two numbers matter: chest for everything worn on the upper
              body, seat for trousers. Take them over a single thin layer or
              nothing, with the tape snug enough to stay level and loose enough
              to slide a finger under.
            </p>

            <dl className="mt-6 grid gap-6 sm:grid-cols-2">
              {[
                {
                  k: "Chest",
                  v: "Around the fullest part, level under the arms and parallel to the floor. Arms down, shoulders relaxed, breathe out. Measuring on a held breath is the commonest way to end up one size small.",
                },
                {
                  k: "Seat",
                  v: "Around the fullest part of the seat with your feet together. This governs the trousers rather than the waist, because a waistband can be let out and a seat cannot.",
                },
                {
                  k: "Waist",
                  v: "At the natural waist — the narrowest point, usually just above the navel, not where a belt sits. Used for guidance only.",
                },
                {
                  k: "Height",
                  v: "Without shoes, heels against the wall. Used for length guidance only; it never changes a size recommendation.",
                },
              ].map((row) => (
                <div key={row.k}>
                  <dt className="font-mono text-[0.6875rem] uppercase tracking-[0.12em] text-chalk">
                    {row.k}
                  </dt>
                  <dd className="mt-1.5 max-w-prose text-[0.9375rem] leading-relaxed text-slate">
                    {row.v}
                  </dd>
                </div>
              ))}
            </dl>

            <p className="mt-6 max-w-prose text-[0.9375rem] leading-relaxed text-slate">
              If you would rather not get a tape out: measure a garment you
              already own and like instead. Lay it flat, measure pit to pit,
              double it, and compare that number to the tables on each garment
              page. Every measurement we publish is taken the same way.
            </p>
          </section>

          {/* Materials. */}
          <section aria-labelledby="cloth-heading" className="border-t border-rule pt-10">
            <h2 id="cloth-heading" className="font-display text-display-sm uppercase text-ink">
              The cloth
            </h2>
            <p className="mt-5 max-w-prose text-[1rem] leading-relaxed text-slate">
              Five categories, each with one job. Weight is printed in grams per
              square metre on every garment page, because weight is what decides
              whether a piece hangs or clings and it is the specification most
              often left out.
            </p>
            <dl className="mt-6 divide-y divide-rule border-y border-rule">
              {CATEGORIES.map((c) => (
                <div key={c.key} className="flex flex-wrap items-baseline gap-x-6 gap-y-1 py-3.5">
                  <dt className="w-28 font-mono text-[0.6875rem] uppercase tracking-[0.12em] text-ink">
                    {c.label}
                  </dt>
                  <dd className="flex-1 text-[0.9375rem] leading-relaxed text-slate">{c.note}</dd>
                </div>
              ))}
            </dl>
          </section>

          {/* Returns — linked from the footer as #returns. */}
          <section aria-labelledby="returns-heading" id="returns" className="scroll-mt-28 border-t border-rule pt-10">
            <h2 id="returns-heading" className="font-display text-display-sm uppercase text-ink">
              Returns
            </h2>
            <div className="mt-5 flex flex-col gap-5 text-[1rem] leading-relaxed text-slate">
              <p className="max-w-prose">
                Sixty days, unworn, in the condition it arrived. Sixty rather
                than fourteen because a garment often has to be lived with
                through a change of weather before you know whether it works.
              </p>
              <p className="max-w-prose">
                If a piece did not fit the way the table said it would, tell us
                the measurement you took. That is not a formality — a systematic
                gap between the published number and the garment in someone&rsquo;s
                hands is a grading error, and it gets corrected in the pattern
                rather than absorbed as a return rate.
              </p>
            </div>
          </section>

          {/* Care — linked from the footer as #care. */}
          <section aria-labelledby="care-heading" id="care" className="scroll-mt-28 border-t border-rule pt-10">
            <h2 id="care-heading" className="font-display text-display-sm uppercase text-ink">
              Care
            </h2>
            <p className="mt-5 max-w-prose text-[1rem] leading-relaxed text-slate">
              Every published measurement describes the garment as it left the
              table. Care is mostly about keeping it that way.
            </p>
            <dl className="mt-6 grid gap-6 sm:grid-cols-2">
              {CARE.map((row) => (
                <div key={row.k}>
                  <dt className="font-display text-[0.9375rem] uppercase leading-tight tracking-tight text-ink">
                    {row.k}
                  </dt>
                  <dd className="mt-1.5 max-w-prose text-[0.9375rem] leading-relaxed text-slate">
                    {row.v}
                  </dd>
                </div>
              ))}
            </dl>
          </section>

          {/* The disclosure. */}
          <section aria-labelledby="demo-heading" className="border-t border-rule pt-10">
            <h2 id="demo-heading" className="font-display text-display-sm uppercase text-ink">
              What this actually is
            </h2>
            <div className="mt-5 flex flex-col gap-5 text-[1rem] leading-relaxed text-slate">
              <p className="max-w-prose">
                PLUMB is a demonstration build, not a shop. Nothing here is for
                sale, no order is fulfilled, and the checkout has no payment
                processor behind it — it validates properly and then charges
                nobody, and it says so on the page.
              </p>
              <p className="max-w-prose">
                What is real is the working. The measurement tables are internally
                consistent across all {GARMENTS.length} pieces and seven sizes,
                the ease arithmetic is the arithmetic a pattern cutter would do,
                and the layer check in the capsule builder compares published
                chest measurements rather than offering styling opinions. The
                garments are drawn as technical flats because a flat is what this
                argument is made of.
              </p>
            </div>
          </section>
        </div>

        {/* Sidebar. */}
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <nav aria-label="On this page" className="panel p-6">
            <p className="eyebrow text-ink">On this page</p>
            <ul className="mt-4 flex flex-col gap-2.5">
              {[
                { href: "#premise-heading", label: "One block, every body" },
                { href: "#ease-heading", label: "How the sizing works" },
                { href: "#measuring", label: "How to measure" },
                { href: "#cloth-heading", label: "The cloth" },
                { href: "#returns", label: "Returns" },
                { href: "#care", label: "Care" },
                { href: "#demo-heading", label: "What this actually is" },
              ].map((l) => (
                <li key={l.href} className="flex gap-2">
                  <span aria-hidden="true" className="font-mono text-[0.6875rem] text-rule">
                    ▪
                  </span>
                  <a
                    href={l.href}
                    className="text-[0.875rem] leading-snug text-slate transition-colors hover:text-ink"
                  >
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>

            <div className="mt-6 border-t border-rule pt-5">
              <p className="text-[0.875rem] leading-relaxed text-slate">
                Two measurements and the whole collection sizes itself to you.
              </p>
              <Button href="/fit" variant="solid" size="sm" className="mt-4 w-full">
                Open the fit finder
              </Button>
            </div>
          </nav>
        </aside>
      </div>
    </div>
  );
}
