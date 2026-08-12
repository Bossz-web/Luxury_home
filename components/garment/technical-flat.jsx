import { cn } from "@/lib/utils";

/**
 * Technical flats.
 *
 * No `"use client"`: these are static SVG drawings with no state or handlers, so
 * they render on the server (the home and product pages) and are equally usable
 * inside client components (the fit overview, the cart, the capsule builder).
 *
 * WHY DRAWINGS AND NOT PHOTOGRAPHS. A garment photographed on one body tells
 * you how it fits that body, which is exactly the claim this brand refuses to
 * make. A technical flat — the drawing a pattern cutter hands to a factory —
 * shows the garment's own shape and nothing else. It is also the honest option
 * here: these are vector drawings, not photographs pretending to be product
 * shots, and they stay crisp at any size without a single binary asset.
 *
 * Each flat is drawn on a 200x260 viewBox, so every garment shares one scale
 * and the silhouettes can be compared directly across the collection.
 *
 * `currentColor` throughout, so a flat inherits whatever the surrounding type
 * colour is and needs no per-theme variants.
 */

const VIEWBOX = "0 0 200 260";

/** Shared stroke treatment — a drafting line, not an illustration outline. */
const stroke = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.6,
  strokeLinejoin: "round",
  strokeLinecap: "round",
};

/** Construction detail — seams, topstitching. Lighter than the silhouette. */
const detail = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 0.9,
  strokeLinecap: "round",
  opacity: 0.55,
};

/** Stitch line — dashed, the way topstitching is notated on a flat. */
const stitch = {
  ...detail,
  strokeDasharray: "3 3",
};

function ShortSleeveTop({ long = false, longBody = false }) {
  const hem = longBody ? 224 : 206;
  return (
    <>
      {/* Body: dropped shoulder, boxy through the hip. */}
      <path
        {...stroke}
        d={`M68 46 L58 40 L44 52 ${long ? "L30 176 L58 186 L64 96" : "L28 96 L54 108 L62 70"} L62 ${hem} L138 ${hem} L138 70 ${long ? "L142 186 L170 176 L156 52" : "L138 70 L146 108 L172 96 L156 52"} L142 40 L132 46 Z`}
      />
      {/* Neckline — a separate path so the rib reads as its own piece. */}
      <path {...stroke} d="M68 46 Q100 62 132 46" />
      <path {...detail} d="M70 52 Q100 66 130 52" />
      {/* Twin-needle hem. */}
      <path {...stitch} d={`M62 ${hem - 8} L138 ${hem - 8}`} />
      {/* Taped shoulder seams. */}
      <path {...stitch} d="M58 40 L68 46" />
      <path {...stitch} d="M142 40 L132 46" />
    </>
  );
}

function Shirt({ camp = false }) {
  return (
    <>
      <path
        {...stroke}
        d="M70 48 L56 42 L40 56 L26 178 L54 188 L60 100 L60 214 L140 214 L140 100 L146 188 L174 178 L160 56 L144 42 L130 48"
      />
      {/* Collar — camp collars sit flat and open, a standard collar stands. */}
      {camp ? (
        <path {...stroke} d="M70 48 L86 68 L100 56 L114 68 L130 48" />
      ) : (
        <path {...stroke} d="M70 48 L84 46 L100 64 L116 46 L130 48 L124 40 L100 44 L76 40 Z" />
      )}
      {/* Placket and buttons. */}
      <path {...detail} d="M100 62 L100 214" />
      <path {...stitch} d="M92 62 L92 214" />
      {[86, 112, 138, 164, 190].map((cy) => (
        <circle key={cy} cx={96} cy={cy} r={2.2} fill="currentColor" opacity={0.5} stroke="none" />
      ))}
      {/* Chest pocket. */}
      <path {...detail} d="M118 84 L142 84 L142 108 L118 108 Z" />
      {/* Cuffs. */}
      <path {...detail} d="M26 168 L54 178" />
      <path {...detail} d="M174 168 L146 178" />
    </>
  );
}

function Knit({ vest = false }) {
  return (
    <>
      {vest ? (
        <path
          {...stroke}
          d="M72 50 L60 44 L52 62 L52 206 L148 206 L148 62 L140 44 L128 50"
        />
      ) : (
        <path
          {...stroke}
          d="M72 50 L58 44 L40 60 L28 176 L56 186 L62 102 L62 206 L138 206 L138 102 L144 186 L172 176 L160 60 L142 44 L128 50"
        />
      )}
      {/* Crew neck, ribbed. */}
      <path {...stroke} d="M72 50 Q100 68 128 50" />
      <path {...detail} d="M75 56 Q100 72 125 56" />
      {/* Rib at the hem — vertical ticks, how rib is notated. */}
      {Array.from({ length: 13 }, (_, i) => 56 + i * 7).map((x) => (
        <line key={x} {...detail} x1={x} y1={192} x2={x} y2={206} />
      ))}
      {/* Armhole band on the vest; fully-fashioned marks on the sleeve. */}
      {vest ? (
        <>
          <path {...detail} d="M60 62 L60 120" />
          <path {...detail} d="M140 62 L140 120" />
        </>
      ) : (
        <>
          <path {...detail} d="M62 102 L48 108" />
          <path {...detail} d="M138 102 L152 108" />
        </>
      )}
    </>
  );
}

function Trouser({ drawcord = false }) {
  return (
    <>
      {/* Waistband. */}
      <path {...stroke} d="M56 40 L144 40 L144 58 L56 58 Z" />
      {/* Legs, falling straight from the seat. */}
      <path
        {...stroke}
        d="M56 58 L52 236 L92 236 L98 120 L102 120 L108 236 L148 236 L144 58"
      />
      {/* Crotch and inseam. */}
      <path {...detail} d="M100 58 L100 120" />
      {drawcord ? (
        <>
          {/* Drawcord, drawn as it hangs. */}
          <path {...detail} d="M88 49 Q94 64 90 74" />
          <path {...detail} d="M112 49 Q106 64 110 74" />
          {/* Gathers across the waistband. */}
          {[64, 72, 80, 120, 128, 136].map((x) => (
            <line key={x} {...detail} x1={x} y1={42} x2={x} y2={56} />
          ))}
        </>
      ) : (
        <>
          {/* Fly and belt loops. */}
          <path {...stitch} d="M108 58 L108 92" />
          {[62, 98, 138].map((x) => (
            <path key={x} {...detail} d={`M${x} 38 L${x} 60`} />
          ))}
          {/* Pocket bags. */}
          <path {...detail} d="M56 62 Q72 78 76 96" />
          <path {...detail} d="M144 62 Q128 78 124 96" />
        </>
      )}
      {/* Hems. */}
      <path {...stitch} d="M52 228 L92 228" />
      <path {...stitch} d="M108 228 L148 228" />
    </>
  );
}

function Outer({ coat = false }) {
  const hem = coat ? 236 : 210;
  return (
    <>
      <path
        {...stroke}
        d={`M68 44 L52 38 L34 56 L${coat ? "22 190 L52 200" : "24 172 L54 182"} L60 ${coat ? "104" : "98"} L60 ${hem} L140 ${hem} L140 ${coat ? "104" : "98"} L${coat ? "148 200 L178 190" : "146 182 L176 172"} L166 56 L148 38 L132 44`}
      />
      {/* Collar. */}
      <path {...stroke} d="M68 44 L84 42 L100 60 L116 42 L132 44 L126 36 L100 40 L74 36 Z" />
      {/* Front edge and buttons. */}
      <path {...detail} d={`M100 58 L100 ${hem}`} />
      <path {...stitch} d={`M91 58 L91 ${hem}`} />
      {(coat ? [92, 124, 156, 188] : [96, 128, 160]).map((cy) => (
        <circle key={cy} cx={95} cy={cy} r={2.4} fill="currentColor" opacity={0.5} stroke="none" />
      ))}
      {coat ? (
        /* Raglan seams — the construction that makes the coat fit broadly. */
        <>
          <path {...detail} d="M68 44 Q56 90 60 130" />
          <path {...detail} d="M132 44 Q144 90 140 130" />
        </>
      ) : (
        /* Four patch pockets, bar-tacked. */
        <>
          <path {...detail} d="M62 108 L86 108 L86 134 L62 134 Z" />
          <path {...detail} d="M114 108 L138 108 L138 134 L114 134 Z" />
          <path {...detail} d="M60 150 L88 150 L88 182 L60 182 Z" />
          <path {...detail} d="M112 150 L140 150 L140 182 L112 182 Z" />
        </>
      )}
    </>
  );
}

/** Maps a garment slug to its drawing. */
const FLATS = {
  "block-tee": () => <ShortSleeveTop />,
  "long-block-tee": () => <ShortSleeveTop long longBody />,
  "atelier-shirt": () => <Shirt />,
  "grain-shirt": () => <Shirt camp />,
  "counterweight-knit": () => <Knit />,
  "seam-vest": () => <Knit vest />,
  "plumb-line-trouser": () => <Trouser />,
  "ease-trouser": () => <Trouser drawcord />,
  "chore-jacket": () => <Outer />,
  "carry-coat": () => <Outer coat />,
};

/**
 * A garment's technical flat.
 *
 * Decorative by default — the garment name is always printed as text beside it,
 * so the drawing carries no information a screen reader would otherwise miss.
 * Pass a `title` to make it a labelled image instead.
 *
 * @param {Object} props
 * @param {string} props.slug
 * @param {string} [props.className]
 * @param {string} [props.title] When set, the SVG is exposed as an image with this label.
 */
export function TechnicalFlat({ slug, className, title }) {
  const Draw = FLATS[slug];
  if (!Draw) return null;

  return (
    <svg
      viewBox={VIEWBOX}
      className={cn("h-full w-full", className)}
      role={title ? "img" : "presentation"}
      aria-label={title || undefined}
      aria-hidden={title ? undefined : "true"}
      focusable="false"
    >
      {title ? <title>{title}</title> : null}
      <Draw />
    </svg>
  );
}
