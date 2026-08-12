import { Button } from "@/components/ui/button";
import { TechnicalFlat } from "@/components/garment/technical-flat";

/**
 * The 404.
 *
 * Written in the vocabulary of the rest of the site — a pattern piece that is
 * not in the file — rather than a shrug or a joke. The routes out are the four
 * that people actually want, because a dead end with one "go home" button just
 * makes someone use the back arrow.
 */
export default function NotFound() {
  return (
    <div className="container flex min-h-[70vh] items-center py-16">
      <div className="grid w-full gap-12 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-center lg:gap-20">
        <div className="max-w-prose">
          <p className="eyebrow">Error 404</p>
          <h1 className="mt-5 font-display text-display-lg uppercase text-ink">
            Not in
            <br />
            the file.
          </h1>
          <p className="mt-6 text-[1.0625rem] leading-relaxed text-slate">
            This page does not exist — a pattern piece that was never drafted, or
            an address that has changed. Nothing is broken on your end.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Button href="/collection" variant="solid" size="md">
              See the collection
            </Button>
            <Button href="/" variant="outline" size="md">
              Back to the front
            </Button>
          </div>

          <nav aria-label="Elsewhere" className="mt-10 border-t border-rule pt-6">
            <p className="eyebrow text-ink">Elsewhere</p>
            <ul className="mt-4 flex flex-wrap gap-x-8 gap-y-2.5">
              {[
                { href: "/fit", label: "Fit finder" },
                { href: "/capsule", label: "Capsule builder" },
                { href: "/about", label: "The house" },
                { href: "/cart", label: "Your bag" },
              ].map((l) => (
                <li key={l.href}>
                  <a
                    href={l.href}
                    className="font-mono text-[0.75rem] uppercase tracking-[0.12em] text-slate underline decoration-rule underline-offset-4 transition-colors hover:text-ink hover:decoration-ink"
                  >
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        {/* A flat with its dimension lines cut short — the drawing equivalent of
         * a missing page. Decorative, so it is hidden from assistive tech. */}
        <div
          aria-hidden="true"
          className="draft-grid hidden aspect-[3/4] items-center justify-center border border-rule bg-card p-10 text-rule lg:flex"
        >
          <TechnicalFlat slug="block-tee" className="w-full opacity-60" />
        </div>
      </div>
    </div>
  );
}
