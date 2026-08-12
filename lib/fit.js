/**
 * The fit engine.
 *
 * WHAT THIS SOLVES. Apparel's biggest failure is returns caused by fit, and the
 * cause is almost always the same: a size label means nothing across brands, so
 * people guess. This module removes the guess by doing what a tailor does —
 * comparing the body to the garment and reporting the gap.
 *
 * THE MODEL. That gap is called *ease*: garment measurement minus body
 * measurement. Ease is the whole of fit. A 100cm chest garment on a 100cm chest
 * body has 0cm ease and cannot be worn; the same garment on an 84cm body has
 * 16cm ease and hangs the way the cutter drew it. So every recommendation here
 * is one calculation — actual ease versus intended ease — and the best size is
 * the one whose actual ease sits closest to target.
 *
 * WHY IT EXPLAINS ITSELF. A size recommendation that just asserts "you're a
 * medium" earns no trust and teaches nothing. Every function here returns the
 * numbers behind the verdict so the interface can show the reasoning: how much
 * room you get, at which measurement, and what the next size up would change.
 *
 * All values are centimetres internally. Conversion happens at the UI edge.
 */

import { FIT_PREFERENCES, SIZE_RUN } from "@/content/garments";

/**
 * Which body measurement governs the fit of each category.
 *
 * Trousers are fitted from the seat, not the waist — a waistband can be
 * adjusted, let out, or held by a drawcord, but a seat that is too small cannot
 * be fixed. Everything worn on the upper body is governed by the chest.
 *
 * @type {Record<import('@/content/garments').Category, "chest" | "hip">}
 */
const GOVERNING_MEASUREMENT = {
  tops: "chest",
  shirting: "chest",
  knitwear: "chest",
  outerwear: "chest",
  trousers: "hip",
};

/**
 * How far actual ease may drift from target before the fit stops being the one
 * the cutter intended. Beyond `snug`/`loose` the garment still goes on, it just
 * reads as a different piece — which the UI says plainly rather than hiding.
 */
const TOLERANCE = {
  /** Within this, the fit is what the pattern intends. */
  ideal: 3,
  /** Wearable, but visibly closer or looser than drafted. */
  acceptable: 7,
};

export const CM_PER_INCH = 2.54;

/**
 * @param {number} cm
 * @returns {number} inches, to one decimal place
 */
export function toInches(cm) {
  return Math.round((cm / CM_PER_INCH) * 10) / 10;
}

/**
 * @param {number} inches
 * @returns {number} centimetres, to one decimal place
 */
export function toCm(inches) {
  return Math.round(inches * CM_PER_INCH * 10) / 10;
}

/**
 * Format a measurement for display in the reader's chosen unit.
 *
 * @param {number} cm
 * @param {"cm" | "in"} unit
 * @returns {string}
 */
export function formatMeasurement(cm, unit) {
  if (!cm && cm !== 0) return "—";
  return unit === "in" ? `${toInches(cm)}"` : `${Math.round(cm * 10) / 10}cm`;
}

/**
 * Plausible bounds for a human body measurement, in centimetres.
 *
 * These are wide on purpose. The job is to catch a typo or a unit mix-up — an
 * inch value typed into a centimetre field, a missing digit — not to tell
 * anyone their body is out of range. Anything inside these bounds is accepted
 * without comment.
 */
export const BODY_LIMITS = {
  chest: { min: 60, max: 180, label: "Chest" },
  waist: { min: 50, max: 170, label: "Waist" },
  hip: { min: 60, max: 190, label: "Hip" },
  height: { min: 120, max: 220, label: "Height" },
};

/**
 * Validate entered body measurements.
 *
 * Only the measurement a garment is actually fitted from is ever required, so
 * this reports per-field problems and lets the caller decide what it needs.
 *
 * @param {Record<string, number | "">} values Raw values in centimetres.
 * @returns {Record<string, string>} Field name to message. Empty when valid.
 */
export function validateBody(values) {
  /** @type {Record<string, string>} */
  const errors = {};

  for (const [field, limit] of Object.entries(BODY_LIMITS)) {
    const raw = values[field];
    if (raw === "" || raw === undefined || raw === null) continue;

    const n = Number(raw);
    if (!Number.isFinite(n)) {
      errors[field] = `${limit.label} must be a number.`;
    } else if (n < limit.min) {
      errors[field] = `That looks too small for a ${limit.label.toLowerCase()} in centimetres — did you enter inches?`;
    } else if (n > limit.max) {
      errors[field] = `That looks too large for a ${limit.label.toLowerCase()} in centimetres.`;
    }
  }

  return errors;
}

/**
 * Score every size of one garment against a body.
 *
 * Returns the full ranked table rather than a single answer, because the
 * interface shows the near-misses too — seeing that L gives 4cm more room than
 * M is what lets someone make their own decision.
 *
 * @param {import('@/content/garments').Garment} garment
 * @param {{ chest?: number, waist?: number, hip?: number, height?: number }} body Centimetres.
 * @param {"close" | "true" | "relaxed"} [preference]
 * @returns {{
 *   measurement: "chest" | "hip",
 *   bodyValue: number,
 *   targetEase: number,
 *   rows: { size: string, garmentValue: number, ease: number, drift: number, verdict: "ideal" | "snug" | "loose" | "tight" | "oversized" }[],
 *   best: string | null,
 *   alternate: string | null
 * } | null} Null when the body lacks the governing measurement.
 */
export function scoreGarment(garment, body, preference = "true") {
  const measurement = GOVERNING_MEASUREMENT[garment.category] ?? "chest";
  const bodyValue = Number(body[measurement]);
  if (!Number.isFinite(bodyValue) || bodyValue <= 0) return null;

  const pref = FIT_PREFERENCES.find((p) => p.key === preference) ?? FIT_PREFERENCES[1];
  const targetEase = garment.ease + pref.shift;

  const rows = garment.sizes.map((size) => {
    const flat = garment.flat[size];
    const garmentValue = measurement === "hip" ? (flat.hip ?? 0) : flat.chest;
    const ease = Math.round((garmentValue - bodyValue) * 10) / 10;
    const drift = Math.round((ease - targetEase) * 10) / 10;

    /** @type {"ideal" | "snug" | "loose" | "tight" | "oversized"} */
    let verdict;
    const magnitude = Math.abs(drift);
    if (magnitude <= TOLERANCE.ideal) verdict = "ideal";
    else if (drift < 0) verdict = magnitude <= TOLERANCE.acceptable ? "snug" : "tight";
    else verdict = magnitude <= TOLERANCE.acceptable ? "loose" : "oversized";

    return { size, garmentValue, ease, drift, verdict };
  });

  /* Rank by absolute drift. Ties resolve to the larger size, because a garment
   * with slightly too much room is wearable and one that is too small is not. */
  const ranked = [...rows].sort((a, b) => {
    const d = Math.abs(a.drift) - Math.abs(b.drift);
    if (d !== 0) return d;
    return b.garmentValue - a.garmentValue;
  });

  const best = ranked[0]?.size ?? null;
  /* Only offer an alternate when it is genuinely close, otherwise it is noise. */
  const second = ranked[1];
  const alternate = second && Math.abs(second.drift) - Math.abs(ranked[0].drift) <= 3 ? second.size : null;

  return { measurement, bodyValue, targetEase, rows, best, alternate };
}

/**
 * Plain-language reading of a fit verdict.
 *
 * Written from the wearer's side of the screen: what it will feel like, not
 * what the arithmetic did.
 *
 * @param {"ideal" | "snug" | "loose" | "tight" | "oversized"} verdict
 * @param {"chest" | "hip"} measurement
 * @returns {string}
 */
export function describeVerdict(verdict, measurement) {
  const where = measurement === "hip" ? "through the seat" : "through the chest";
  switch (verdict) {
    case "ideal":
      return `Sits as drafted ${where}.`;
    case "snug":
      return `Closer ${where} than the cutter intended.`;
    case "tight":
      return `Too little room ${where}. Size up.`;
    case "loose":
      return `More room ${where} than drafted.`;
    case "oversized":
      return `Considerably more room ${where} than drafted.`;
    default:
      return "";
  }
}

/**
 * Recommend a size for every garment at once, for the saved-profile view.
 *
 * @param {import('@/content/garments').Garment[]} garments
 * @param {{ chest?: number, waist?: number, hip?: number, height?: number }} body
 * @param {"close" | "true" | "relaxed"} [preference]
 * @returns {Record<string, { size: string, verdict: string, ease: number } | null>} Keyed by slug.
 */
export function recommendAll(garments, body, preference = "true") {
  /** @type {Record<string, { size: string, verdict: string, ease: number } | null>} */
  const out = {};

  for (const garment of garments) {
    const scored = scoreGarment(garment, body, preference);
    if (!scored || !scored.best) {
      out[garment.slug] = null;
      continue;
    }
    const row = scored.rows.find((r) => r.size === scored.best);
    out[garment.slug] = row
      ? { size: row.size, verdict: row.verdict, ease: row.ease }
      : null;
  }

  return out;
}

/**
 * Whether a body has enough entered to size a given category.
 *
 * @param {{ chest?: number, waist?: number, hip?: number }} body
 * @param {import('@/content/garments').Category} category
 * @returns {boolean}
 */
export function canSize(body, category) {
  const field = GOVERNING_MEASUREMENT[category] ?? "chest";
  const value = Number(body[field]);
  return Number.isFinite(value) && value > 0;
}

/** The size labels, for rendering an empty table before anything is entered. */
export const ALL_SIZES = SIZE_RUN.map((s) => s.key);
