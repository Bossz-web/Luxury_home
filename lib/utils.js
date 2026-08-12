import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Merge Tailwind class names, letting later classes win conflicts.
 *
 * `clsx` resolves the conditional syntax; `twMerge` then removes the earlier of
 * any two classes that set the same property, so a variant passed by a caller
 * overrides a component's own default instead of depending on stylesheet order.
 *
 * @param {...any} inputs
 * @returns {string}
 */
export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

/**
 * Format a whole-dollar price.
 *
 * @param {number} amount
 * @returns {string}
 */
export function formatPrice(amount) {
  return `$${amount.toLocaleString("en-US")}`;
}
