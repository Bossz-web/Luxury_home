import { FitFinder } from "@/components/fit/fit-finder";
import { FitOverview } from "@/components/fit/fit-overview";

export const metadata = {
  title: "Fit finder",
  description:
    "Enter your chest and seat once and see your size in every piece, with the ease each one gives you. Measurements stay on your own device.",
};

/**
 * The fit page.
 *
 * Two halves: entry on the left, the consequence on the right. Putting the
 * result beside the form rather than after it means the table visibly changes as
 * numbers are typed, which is what teaches the ease idea without a tutorial.
 */
export default function FitPage() {
  return (
    <div className="container py-12 lg:py-16">
      <header className="max-w-3xl">
        <p className="eyebrow">Fit finder</p>
        <h1 className="mt-5 font-display text-display-md uppercase text-ink">
          Two numbers,
          <br />
          then never again.
        </h1>
        <p className="mt-6 max-w-prose text-[1.0625rem] leading-relaxed text-slate">
          A size label means something different at every brand, which is why
          people guess and why guessing is the single biggest cause of returns in
          clothing. Give us a chest and a seat measurement and we will do what a
          tailor does — compare your body to the garment and tell you the gap.
        </p>
      </header>

      <hr className="rule-line my-10" />

      <div className="grid gap-12 lg:grid-cols-[24rem_minmax(0,1fr)] lg:gap-16">
        <div>
          <FitFinder />
        </div>

        <div className="flex flex-col gap-12">
          <FitOverview />

          {/* The vocabulary, stated once, in the place people will look for it. */}
          <section aria-labelledby="ease-heading" className="border-t border-rule pt-8">
            <h2 id="ease-heading" className="font-display text-display-sm uppercase text-ink">
              What ease is
            </h2>
            <div className="mt-5 grid gap-6 sm:grid-cols-2">
              <p className="max-w-prose text-[0.9375rem] leading-relaxed text-slate">
                Ease is the garment measurement minus your own. A 100cm chest
                garment on a 100cm chest has no ease and cannot be worn. The same
                garment on an 84cm chest has 16cm of ease and hangs the way the
                cutter drew it. Ease is the whole of fit.
              </p>
              <p className="max-w-prose text-[0.9375rem] leading-relaxed text-slate">
                Every piece here is drafted with a target ease — 16cm for the tee,
                30cm for the coat, because a coat has to go over everything. Your
                fit preference shifts that target, which is why two people with
                identical measurements can correctly be told different sizes.
              </p>
            </div>

            <h3 id="measuring" className="mt-10 eyebrow text-ink">
              Taking the measurements
            </h3>
            <dl className="mt-4 grid gap-5 sm:grid-cols-2">
              {[
                {
                  k: "Chest",
                  v: "Tape around the fullest part, level under the arms and parallel to the floor. Stand relaxed and breathe out — measuring on a held breath is the commonest way to end up one size small.",
                },
                {
                  k: "Seat",
                  v: "Around the fullest part of the seat with your feet together. This governs trousers, because a waistband can be let out and a seat cannot.",
                },
                {
                  k: "Waist",
                  v: "At the natural waist, the narrowest point, usually just above the navel. Not where a belt sits.",
                },
                {
                  k: "Height",
                  v: "Without shoes, heels against the wall. We use it for length guidance only.",
                },
              ].map((row) => (
                <div key={row.k}>
                  <dt className="font-mono text-[0.6875rem] uppercase tracking-[0.12em] text-chalk">
                    {row.k}
                  </dt>
                  <dd className="mt-1.5 max-w-prose text-[0.875rem] leading-relaxed text-slate">
                    {row.v}
                  </dd>
                </div>
              ))}
            </dl>

            <p className="mt-8 max-w-prose border-l-2 border-rule pl-4 text-[0.875rem] leading-relaxed text-slate">
              Your measurements are held in this browser and nowhere else. There is
              no account on this site, nothing is sent to a server, and clearing
              them really does delete them.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
