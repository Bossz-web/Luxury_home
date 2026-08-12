"use client";

import Link from "next/link";

import { canSize, scoreGarment } from "@/lib/fit";
import { cn, formatPrice } from "@/lib/utils";
import { TechnicalFlat } from "@/components/garment/technical-flat";
import { useFit } from "@/context/fit-provider";

/**
 * A garment in a listing.
 *
 * WHY THE CARD CARRIES A SIZE. Once measurements exist, the recommendation
 * belongs everywhere the garment appears — that is the difference between a fit
 * tool and a fit *system*. Someone browsing the collection should see "you're an
 * L in this" before they ever open the page, and see it change from piece to
 * piece, because it genuinely does: the same body is an M in the vest and an L
 * in the tee.
 *
 * Before measurements exist the card says nothing about size rather than
 * guessing, and the flat plus the drafted ease still tell you what the garment
 * is.
 */

/**
 * @param {Object} props
 * @param {import('@/content/garments').Garment} props.garment
 * @param {string} [props.className]
 */
export function GarmentCard({ garment, className }) {
  const { body, profile, hasProfile } = useFit();

  const sizeable = hasProfile && canSize(body, garment.category);
  const score = sizeable ? scoreGarment(garment, body, profile.preference) : null;
  const best = score?.best ?? null;

  return (
    <article className={cn("group flex flex-col", className)}>
      <Link
        href={`/collection/${garment.slug}`}
        className="flex flex-col focus-visible:ring-2 focus-visible:ring-chalk focus-visible:ring-offset-2"
      >
        {/* The flat on squared paper — the garment's own shape, on no body. */}
        <div className="draft-grid relative aspect-[4/5] border border-rule bg-card">
          <div className="absolute inset-0 flex items-center justify-center p-8 text-ink transition-transform duration-500 ease-draft group-hover:scale-[1.03]">
            <TechnicalFlat slug={garment.slug} />
          </div>

          {/* The recommendation, set as a spec stamp in the corner. */}
          {best ? (
            <p className="absolute left-0 top-0 border-b border-r border-rule bg-card px-2.5 py-1.5">
              <span className="font-mono text-[0.625rem] uppercase tracking-[0.16em] text-slate">
                Your size
              </span>{" "}
              <span className="font-mono text-spec font-semibold tabular-nums text-ink">
                {best}
              </span>
            </p>
          ) : null}
        </div>

        <div className="mt-4 flex items-baseline justify-between gap-4">
          <h3 className="font-display text-[1.0625rem] uppercase leading-tight tracking-tight text-ink">
            {garment.name}
          </h3>
          <p className="font-mono text-spec tabular-nums text-ink">
            {formatPrice(garment.price)}
          </p>
        </div>

        <p className="mt-1 text-[0.875rem] leading-snug text-slate">{garment.line}</p>
      </Link>

      {/* Spec footer — the two facts that matter before you open the page. */}
      <dl className="mt-3 flex flex-wrap gap-x-5 gap-y-1 border-t border-rule pt-3 font-mono text-[0.6875rem] text-slate">
        <div className="flex gap-1.5">
          <dt className="uppercase tracking-[0.12em]">Ease</dt>
          <dd className="tabular-nums text-ink">+{garment.ease}cm</dd>
        </div>
        <div className="flex gap-1.5">
          <dt className="uppercase tracking-[0.12em]">Weight</dt>
          <dd className="tabular-nums text-ink">{garment.gsm}gsm</dd>
        </div>
        <div className="flex gap-1.5">
          <dt className="uppercase tracking-[0.12em]">Sizes</dt>
          <dd className="text-ink">
            {garment.sizes[0]}–{garment.sizes[garment.sizes.length - 1]}
          </dd>
        </div>
      </dl>
    </article>
  );
}
