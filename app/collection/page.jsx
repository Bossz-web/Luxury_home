import { GARMENTS } from "@/content/garments";
import { CollectionBrowser } from "@/components/collection/collection-browser";

export const metadata = {
  title: "Collection",
  description:
    "One catalogue of ten pieces, cut XS to 3XL in a single size run. Every garment's flat measurements are published, and once you have entered your chest the collection sizes itself to you.",
};

/**
 * The collection index.
 *
 * The page itself is a server component — the heading and the argument are
 * static. Only the browser beneath it is client-side, because filtering by "what
 * fits me" needs the measurement profile held in the browser.
 */
export default function CollectionPage() {
  return (
    <div className="container py-12 lg:py-16">
      <header className="max-w-3xl">
        <p className="eyebrow">The collection</p>
        <h1 className="mt-5 font-display text-display-md uppercase text-ink">
          {GARMENTS.length} pieces.
          <br />
          One size run.
        </h1>
        <p className="mt-6 max-w-prose text-[1.0625rem] leading-relaxed text-slate">
          There is no menswear here and no womenswear. There is a block, drafted
          once, cut in seven sizes, with every measurement published. Enter your
          chest and every card below will tell you your size in that piece.
        </p>
      </header>

      <hr className="rule-line my-10" />

      <CollectionBrowser />
    </div>
  );
}
