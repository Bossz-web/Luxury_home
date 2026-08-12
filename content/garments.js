/**
 * PLUMB — the house block.
 *
 * Single source of truth. Every page reads from this file; nothing about a
 * garment is defined anywhere else.
 *
 * WHY MEASUREMENTS AND NOT SIZES. The brand's whole claim is that a garment is
 * defined by its dimensions, not by a gendered label. So the canonical data for
 * every piece is a table of *flat* measurements — the garment laid on a table
 * and measured edge to edge, which is what a tailor actually records. "M" is
 * only a shorthand for one column of that table. `lib/fit.js` recommends a size
 * by comparing these numbers to a body, never by guessing from a label.
 *
 * All measurements are centimetres. Flat chest is measured pit to pit and
 * DOUBLED to give the full circumference, so it can be compared directly to a
 * body measurement taken around the chest.
 *
 * @typedef {"tops" | "shirting" | "knitwear" | "trousers" | "outerwear"} Category
 * @typedef {"XS" | "S" | "M" | "L" | "XL" | "2XL" | "3XL"} SizeKey
 *
 * @typedef {Object} FlatMeasurements
 * @property {number} chest      Full circumference at the chest, cm.
 * @property {number} [waist]    Full circumference at the natural waist, cm.
 * @property {number} [hip]      Full circumference at the seat, cm.
 * @property {number} length     Centre-back or outseam length, cm.
 * @property {number} [shoulder] Seam to seam across the back, cm.
 * @property {number} [sleeve]   Shoulder point to cuff, cm.
 * @property {number} [inseam]   Crotch to hem, trousers only, cm.
 *
 * @typedef {Object} Garment
 * @property {string} slug
 * @property {string} name
 * @property {string} line          One line, shown under the name.
 * @property {Category} category
 * @property {number} price         Whole USD.
 * @property {string} composition   Fibre content, as it appears on the label.
 * @property {number} gsm           Fabric weight, grams per square metre.
 * @property {string} mill          Where the cloth was woven or knitted.
 * @property {string} finish        What was done to the cloth after weaving.
 * @property {string[]} care        Care instructions, in order of operation.
 * @property {string} description   Two or three sentences of real copy.
 * @property {string} construction  Longer passage on how it is made.
 * @property {SizeKey[]} sizes      Which sizes this piece is cut in.
 * @property {Record<SizeKey, FlatMeasurements>} flat  Garment measurements per size.
 * @property {number} ease          Intended ease at the chest, cm. The gap the
 *                                  cutter designed between body and garment.
 * @property {"layering" | "top" | "bottom"} role  Used by the capsule builder.
 * @property {boolean} featured
 */

/**
 * The size run. One run, no gendered split — the entire premise of the house.
 *
 * The labels exist because people need a shorthand to talk to each other, but
 * they are deliberately secondary to the measurements everywhere in the UI.
 *
 * @type {{ key: import('./garments').SizeKey, label: string }[]}
 */
export const SIZE_RUN = [
  { key: "XS", label: "XS" },
  { key: "S", label: "S" },
  { key: "M", label: "M" },
  { key: "L", label: "L" },
  { key: "XL", label: "XL" },
  { key: "2XL", label: "2XL" },
  { key: "3XL", label: "3XL" },
];

/**
 * How close the wearer wants the garment to sit. This shifts the target ease
 * used by `lib/fit.js`, so two people with identical measurements can be
 * recommended different sizes — which is correct, because fit is a preference
 * and not only a dimension.
 *
 * @type {{ key: "close" | "true" | "relaxed", label: string, note: string, shift: number }[]}
 */
export const FIT_PREFERENCES = [
  { key: "close", label: "Close", note: "Skims the body. Less room than the cutter intended.", shift: -5 },
  { key: "true", label: "As cut", note: "The ease the pattern was drafted with.", shift: 0 },
  { key: "relaxed", label: "Relaxed", note: "Extra room through the body.", shift: 6 },
];

/**
 * The categories, in the order they appear in navigation.
 *
 * @type {{ key: Category, label: string, note: string }[]}
 */
export const CATEGORIES = [
  { key: "tops", label: "Tops", note: "Jersey, cut heavy enough to hang." },
  { key: "shirting", label: "Shirting", note: "Woven, worn open or closed." },
  { key: "knitwear", label: "Knitwear", note: "Spun for weight, not for speed." },
  { key: "trousers", label: "Trousers", note: "Drafted from the seat, not the waist." },
  { key: "outerwear", label: "Outerwear", note: "The last layer. Cut to go over everything." },
];

/** @type {Garment[]} */
export const GARMENTS = [
  {
    slug: "block-tee",
    name: "Block Tee",
    line: "The house block, in 240gsm jersey.",
    category: "tops",
    price: 68,
    composition: "100% organic cotton",
    gsm: 240,
    mill: "Knitted in Porto, Portugal",
    finish: "Enzyme-washed, then dried flat to set the shrinkage before cutting",
    care: ["Machine wash cold", "Wash with like colours", "Dry flat", "Warm iron if needed"],
    description:
      "The pattern every other piece is drafted from. A boxy body with a dropped shoulder, cut in a jersey heavy enough to hold its own shape rather than follow yours.",
    construction:
      "The shoulder seam is taped with self-fabric so it cannot stretch out over time — the failure that ends most jersey tees long before the cloth is worn. Side seams are flat-locked, the hem is twin-needled at 2.5cm, and the neck rib is knitted on the same machine as the body so it shrinks at the same rate.",
    sizes: ["XS", "S", "M", "L", "XL", "2XL", "3XL"],
    ease: 16,
    role: "top",
    featured: true,
    flat: {
      XS: { chest: 100, length: 66, shoulder: 46, sleeve: 20 },
      S: { chest: 106, length: 68, shoulder: 48, sleeve: 21 },
      M: { chest: 112, length: 70, shoulder: 50, sleeve: 22 },
      L: { chest: 118, length: 72, shoulder: 52, sleeve: 23 },
      XL: { chest: 124, length: 74, shoulder: 54, sleeve: 24 },
      "2XL": { chest: 132, length: 76, shoulder: 56, sleeve: 25 },
      "3XL": { chest: 140, length: 78, shoulder: 58, sleeve: 26 },
    },
  },
  {
    slug: "atelier-shirt",
    name: "Atelier Shirt",
    line: "Oxford cloth, cut square.",
    category: "shirting",
    price: 145,
    composition: "100% cotton oxford",
    gsm: 165,
    mill: "Woven in Imabari, Japan",
    finish: "Loom-state, washed once to relax the weave",
    care: ["Machine wash cold", "Line dry", "Iron damp on the reverse", "Do not tumble dry"],
    description:
      "A shirt with no darts and no waist suppression — it hangs from the shoulder and falls straight, which is why it fits bodies a tailored shirt refuses.",
    construction:
      "Single-needle felled side seams, so the inside is as clean as the outside. The collar is fused with a woven interlining rather than glued, and the placket is cut on the same grain as the body so it will not twist after washing. Buttons are corozo, drilled four-hole.",
    sizes: ["XS", "S", "M", "L", "XL", "2XL", "3XL"],
    ease: 20,
    role: "layering",
    featured: true,
    flat: {
      XS: { chest: 104, waist: 102, length: 72, shoulder: 45, sleeve: 60 },
      S: { chest: 110, waist: 108, length: 74, shoulder: 47, sleeve: 61 },
      M: { chest: 116, waist: 114, length: 76, shoulder: 49, sleeve: 62.5 },
      L: { chest: 122, waist: 120, length: 78, shoulder: 51, sleeve: 64 },
      XL: { chest: 128, waist: 126, length: 80, shoulder: 53, sleeve: 65 },
      "2XL": { chest: 136, waist: 134, length: 82, shoulder: 55, sleeve: 66 },
      "3XL": { chest: 144, waist: 142, length: 84, shoulder: 57, sleeve: 67 },
    },
  },
  {
    slug: "counterweight-knit",
    name: "Counterweight Knit",
    line: "Lambswool, five gauge.",
    category: "knitwear",
    price: 210,
    composition: "100% lambswool",
    gsm: 420,
    mill: "Spun and knitted in Hawick, Scotland",
    finish: "Milled and pressed, not chemically softened",
    care: ["Hand wash cool or wool cycle", "Do not wring", "Dry flat away from heat", "Fold, never hang"],
    description:
      "Knitted at five gauge, which is coarse enough to see the stitch and heavy enough that the sweater hangs from the shoulders instead of clinging. It will felt slightly in the first year and then stop.",
    construction:
      "Fully fashioned — the panels are knitted to shape and linked by hand at the shoulder, rather than cut from a knitted blanket and overlocked. That is why the seams sit flat and why the piece can be repaired instead of replaced.",
    sizes: ["XS", "S", "M", "L", "XL", "2XL", "3XL"],
    ease: 18,
    role: "layering",
    featured: true,
    flat: {
      XS: { chest: 102, length: 64, shoulder: 44, sleeve: 61 },
      S: { chest: 108, length: 66, shoulder: 46, sleeve: 62 },
      M: { chest: 114, length: 68, shoulder: 48, sleeve: 63.5 },
      L: { chest: 120, length: 70, shoulder: 50, sleeve: 65 },
      XL: { chest: 126, length: 72, shoulder: 52, sleeve: 66 },
      "2XL": { chest: 134, length: 74, shoulder: 54, sleeve: 67 },
      "3XL": { chest: 142, length: 76, shoulder: 56, sleeve: 68 },
    },
  },
  {
    slug: "plumb-line-trouser",
    name: "Plumb Line Trouser",
    line: "Drafted from the seat.",
    category: "trousers",
    price: 175,
    composition: "62% linen, 38% cotton",
    gsm: 290,
    mill: "Woven in Kortrijk, Belgium",
    finish: "Garment-washed to soften the linen and pre-shrink the cotton",
    care: ["Machine wash cold", "Line dry", "Iron while damp", "Creases are expected"],
    description:
      "Cut wide and straight from a high rise, with the leg falling from the seat rather than the waist — the reason it reads the same on very different bodies.",
    construction:
      "A two-piece waistband with a curtain, so it can be let out by 3cm without disturbing the seat. Pockets are bagged in cotton twill rather than the shell fabric, which keeps the line clean through the hip. The hem is left long and unfinished for the wearer's own tailor.",
    sizes: ["XS", "S", "M", "L", "XL", "2XL", "3XL"],
    ease: 12,
    role: "bottom",
    featured: true,
    flat: {
      XS: { chest: 0, waist: 74, hip: 102, length: 104, inseam: 74 },
      S: { chest: 0, waist: 80, hip: 108, length: 105, inseam: 75 },
      M: { chest: 0, waist: 86, hip: 114, length: 106, inseam: 76 },
      L: { chest: 0, waist: 92, hip: 120, length: 107, inseam: 76 },
      XL: { chest: 0, waist: 98, hip: 126, length: 108, inseam: 77 },
      "2XL": { chest: 0, waist: 106, hip: 134, length: 109, inseam: 77 },
      "3XL": { chest: 0, waist: 114, hip: 142, length: 110, inseam: 78 },
    },
  },
  {
    slug: "chore-jacket",
    name: "Chore Jacket",
    line: "Moleskin, four pockets.",
    category: "outerwear",
    price: 265,
    composition: "100% cotton moleskin",
    gsm: 340,
    mill: "Woven in Lancashire, England",
    finish: "Brushed on the face, then sanforized",
    care: ["Machine wash cold", "Line dry", "Do not bleach", "Wash rarely — brush instead"],
    description:
      "The French workwear pattern, cut one step longer and squarer so it goes over the knit without riding up. Moleskin starts stiff and takes about a season to break in.",
    construction:
      "Bar-tacked at every pocket corner and stress point. The body is unlined so it can be repaired, and the interior seams are bound in cotton tape. The buttons are stitched through a stay button on the reverse so they take the load without tearing the cloth.",
    sizes: ["XS", "S", "M", "L", "XL", "2XL", "3XL"],
    ease: 26,
    role: "layering",
    featured: false,
    flat: {
      XS: { chest: 110, length: 70, shoulder: 47, sleeve: 61 },
      S: { chest: 116, length: 72, shoulder: 49, sleeve: 62 },
      M: { chest: 122, length: 74, shoulder: 51, sleeve: 63.5 },
      L: { chest: 128, length: 76, shoulder: 53, sleeve: 65 },
      XL: { chest: 134, length: 78, shoulder: 55, sleeve: 66 },
      "2XL": { chest: 142, length: 80, shoulder: 57, sleeve: 67 },
      "3XL": { chest: 150, length: 82, shoulder: 59, sleeve: 68 },
    },
  },
  {
    slug: "seam-vest",
    name: "Seam Vest",
    line: "A layer with no sleeves to fit.",
    category: "knitwear",
    price: 138,
    composition: "80% merino, 20% cotton",
    gsm: 330,
    mill: "Knitted in Biella, Italy",
    finish: "Steamed and pressed",
    care: ["Hand wash cool", "Dry flat", "Fold, never hang"],
    description:
      "The easiest thing in the collection to fit, because it removes the two measurements that cause the most trouble — sleeve length and shoulder slope.",
    construction:
      "Fully fashioned with a linked armhole band, so the edge cannot stretch. The rib at the hem is knitted at a tighter tension than the body to hold the shape.",
    sizes: ["XS", "S", "M", "L", "XL", "2XL", "3XL"],
    ease: 14,
    role: "layering",
    featured: false,
    flat: {
      XS: { chest: 98, length: 60, shoulder: 36 },
      S: { chest: 104, length: 62, shoulder: 38 },
      M: { chest: 110, length: 64, shoulder: 40 },
      L: { chest: 116, length: 66, shoulder: 42 },
      XL: { chest: 122, length: 68, shoulder: 44 },
      "2XL": { chest: 130, length: 70, shoulder: 46 },
      "3XL": { chest: 138, length: 72, shoulder: 48 },
    },
  },
  {
    slug: "grain-shirt",
    name: "Grain Shirt",
    line: "Linen, worn open.",
    category: "shirting",
    price: 155,
    composition: "100% European flax linen",
    gsm: 190,
    mill: "Woven in Kortrijk, Belgium",
    finish: "Stone-washed twice for drape",
    care: ["Machine wash cold", "Line dry", "Iron damp or leave creased", "Softens with every wash"],
    description:
      "Cut with a camp collar and a straight hem so it works untucked. Linen creases — that is the material behaving correctly, not a fault.",
    construction:
      "French seams throughout, which is slower to sew but leaves no raw edge inside a garment that will be washed hundreds of times. The collar is unfused and soft, so it rolls instead of standing.",
    sizes: ["XS", "S", "M", "L", "XL", "2XL", "3XL"],
    ease: 22,
    role: "layering",
    featured: false,
    flat: {
      XS: { chest: 106, length: 70, shoulder: 46, sleeve: 22 },
      S: { chest: 112, length: 72, shoulder: 48, sleeve: 23 },
      M: { chest: 118, length: 74, shoulder: 50, sleeve: 24 },
      L: { chest: 124, length: 76, shoulder: 52, sleeve: 25 },
      XL: { chest: 130, length: 78, shoulder: 54, sleeve: 26 },
      "2XL": { chest: 138, length: 80, shoulder: 56, sleeve: 27 },
      "3XL": { chest: 146, length: 82, shoulder: 58, sleeve: 28 },
    },
  },
  {
    slug: "ease-trouser",
    name: "Ease Trouser",
    line: "Drawcord, no fly.",
    category: "trousers",
    price: 145,
    composition: "100% cotton twill",
    gsm: 260,
    mill: "Woven in Osaka, Japan",
    finish: "Garment-dyed after making up",
    care: ["Machine wash cold", "Tumble dry low", "Warm iron", "Colour will settle after three washes"],
    description:
      "A drawcord waist over a tapered leg. Because the waistband is elastic across the back, it fits a wider range of bodies than the measurement table suggests.",
    construction:
      "The elastic is enclosed in a casing rather than stitched directly to the cloth, so it can be replaced when it tires — the part of a drawcord trouser that always fails first. Belt loops are retained for wearers who want them.",
    sizes: ["XS", "S", "M", "L", "XL", "2XL", "3XL"],
    ease: 14,
    role: "bottom",
    featured: false,
    flat: {
      XS: { chest: 0, waist: 70, hip: 100, length: 98, inseam: 70 },
      S: { chest: 0, waist: 76, hip: 106, length: 99, inseam: 71 },
      M: { chest: 0, waist: 82, hip: 112, length: 100, inseam: 72 },
      L: { chest: 0, waist: 88, hip: 118, length: 101, inseam: 72 },
      XL: { chest: 0, waist: 94, hip: 124, length: 102, inseam: 73 },
      "2XL": { chest: 0, waist: 102, hip: 132, length: 103, inseam: 73 },
      "3XL": { chest: 0, waist: 110, hip: 140, length: 104, inseam: 74 },
    },
  },
  {
    slug: "long-block-tee",
    name: "Long Block Tee",
    line: "The block, extended.",
    category: "tops",
    price: 78,
    composition: "100% organic cotton",
    gsm: 240,
    mill: "Knitted in Porto, Portugal",
    finish: "Enzyme-washed, dried flat",
    care: ["Machine wash cold", "Dry flat", "Warm iron if needed"],
    description:
      "The Block Tee with a long sleeve and 6cm more body. Cut from the identical pattern, so if you know your size in one you know it in the other.",
    construction:
      "Same taped shoulder and twin-needle hem as the Block Tee. The cuff is a knitted rib rather than a turned hem, so it holds at the wrist without gripping.",
    sizes: ["XS", "S", "M", "L", "XL", "2XL", "3XL"],
    ease: 16,
    role: "top",
    featured: false,
    flat: {
      XS: { chest: 100, length: 72, shoulder: 46, sleeve: 60 },
      S: { chest: 106, length: 74, shoulder: 48, sleeve: 61 },
      M: { chest: 112, length: 76, shoulder: 50, sleeve: 62.5 },
      L: { chest: 118, length: 78, shoulder: 52, sleeve: 64 },
      XL: { chest: 124, length: 80, shoulder: 54, sleeve: 65 },
      "2XL": { chest: 132, length: 82, shoulder: 56, sleeve: 66 },
      "3XL": { chest: 140, length: 84, shoulder: 58, sleeve: 67 },
    },
  },
  {
    slug: "carry-coat",
    name: "Carry Coat",
    line: "Wool melton, unstructured.",
    category: "outerwear",
    price: 445,
    composition: "80% wool, 20% nylon melton",
    gsm: 610,
    mill: "Woven in Huddersfield, England",
    finish: "Milled and cropped for a dense, weatherproof face",
    care: ["Dry clean only", "Brush after wearing", "Hang on a broad hanger", "Air rather than clean where possible"],
    description:
      "A coat with no shoulder pad and no canvas — it takes the shape of whoever is wearing it. Melton this heavy is effectively windproof without a membrane.",
    construction:
      "Raglan sleeves, which remove shoulder width from the fitting problem entirely and are the single reason this coat works across such different frames. Seams are pressed open and taped, and the body is half-lined in cupro so it slides over a knit.",
    sizes: ["XS", "S", "M", "L", "XL", "2XL", "3XL"],
    ease: 30,
    role: "layering",
    featured: false,
    flat: {
      XS: { chest: 114, length: 96, sleeve: 62 },
      S: { chest: 120, length: 98, sleeve: 63 },
      M: { chest: 126, length: 100, sleeve: 64.5 },
      L: { chest: 132, length: 102, sleeve: 66 },
      XL: { chest: 138, length: 104, sleeve: 67 },
      "2XL": { chest: 146, length: 106, sleeve: 68 },
      "3XL": { chest: 154, length: 108, sleeve: 69 },
    },
  },
];

/**
 * @param {string} slug
 * @returns {Garment | undefined}
 */
export function getGarment(slug) {
  return GARMENTS.find((g) => g.slug === slug);
}

/** @returns {Garment[]} */
export function getFeatured() {
  return GARMENTS.filter((g) => g.featured);
}
