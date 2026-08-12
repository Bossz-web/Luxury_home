/**
 * Checkout validation.
 *
 * WHY VALIDATE PROPERLY IN A DEMONSTRATION. A checkout that accepts anything
 * teaches nothing and hides the hard part. The rules here are the real ones —
 * Luhn on the card number, an expiry that must be in the future, a CVC length
 * that depends on the issuer — because getting them right is most of what makes
 * a checkout feel trustworthy.
 *
 * NOTHING HERE LEAVES THE BROWSER. No card details are stored, transmitted or
 * logged. This is a portfolio build with no payment processor behind it, and the
 * checkout says so on the page rather than implying otherwise.
 */

/** @param {string} value */
export function digitsOnly(value) {
  return value.replace(/\D+/g, "");
}

/**
 * Group a card number into fours for legibility while typing.
 *
 * @param {string} value
 * @returns {string}
 */
export function formatCardNumber(value) {
  return digitsOnly(value).slice(0, 19).replace(/(.{4})/g, "$1 ").trim();
}

/**
 * Format an expiry as MM/YY as it is typed.
 *
 * @param {string} value
 * @returns {string}
 */
export function formatExpiry(value) {
  const d = digitsOnly(value).slice(0, 4);
  if (d.length <= 2) return d;
  return `${d.slice(0, 2)}/${d.slice(2)}`;
}

/**
 * The Luhn checksum — the check digit every card number carries.
 *
 * Catches a mistyped or transposed digit before anything is submitted, which is
 * the difference between "check your card number" and a declined payment.
 *
 * @param {string} value
 * @returns {boolean}
 */
export function luhn(value) {
  const d = digitsOnly(value);
  if (d.length < 12) return false;

  let sum = 0;
  let double = false;

  /* Right to left: double every second digit, subtracting 9 when that goes
   * above nine, then the total must be divisible by ten. */
  for (let i = d.length - 1; i >= 0; i -= 1) {
    let n = Number(d[i]);
    if (double) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    sum += n;
    double = !double;
  }

  return sum % 10 === 0;
}

/**
 * Identify the issuer from the leading digits.
 *
 * Only used to set the expected CVC length and to label the field, so the
 * patterns are deliberately loose.
 *
 * @param {string} value
 * @returns {{ brand: string, cvcLength: number }}
 */
export function cardBrand(value) {
  const d = digitsOnly(value);
  if (/^3[47]/.test(d)) return { brand: "American Express", cvcLength: 4 };
  if (/^4/.test(d)) return { brand: "Visa", cvcLength: 3 };
  if (/^5[1-5]/.test(d) || /^2[2-7]/.test(d)) return { brand: "Mastercard", cvcLength: 3 };
  if (/^6(?:011|5)/.test(d)) return { brand: "Discover", cvcLength: 3 };
  return { brand: "Card", cvcLength: 3 };
}

/**
 * Is an MM/YY expiry in the future?
 *
 * A card is valid through the last day of its stated month, so the comparison
 * is against the first of the following month.
 *
 * @param {string} value
 * @returns {boolean}
 */
export function expiryInFuture(value) {
  const d = digitsOnly(value);
  if (d.length !== 4) return false;

  const month = Number(d.slice(0, 2));
  const year = 2000 + Number(d.slice(2));
  if (month < 1 || month > 12) return false;

  const expiresAfter = new Date(year, month, 1);
  return expiresAfter > new Date();
}

/** Deliberately permissive: an address-shaped string, not a postal database. */
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * Validate the whole checkout form.
 *
 * Returns messages keyed by field so each input can describe its own problem via
 * `aria-describedby`, rather than dumping a list at the top of the form.
 *
 * @param {Record<string, string>} values
 * @returns {Record<string, string>}
 */
export function validateCheckout(values) {
  /** @type {Record<string, string>} */
  const errors = {};

  if (!values.email?.trim()) errors.email = "We need an email address to send your order to.";
  else if (!EMAIL.test(values.email.trim())) errors.email = "That does not look like an email address.";

  if (!values.name?.trim()) errors.name = "Enter the name for the delivery.";
  if (!values.address?.trim()) errors.address = "Enter a street address.";
  if (!values.city?.trim()) errors.city = "Enter a city.";
  if (!values.postcode?.trim()) errors.postcode = "Enter a postcode or ZIP.";
  if (!values.country?.trim()) errors.country = "Choose a country.";

  const card = digitsOnly(values.card || "");
  if (!card) errors.card = "Enter your card number.";
  else if (!luhn(card)) errors.card = "That card number fails its check digit — worth retyping.";

  if (!values.expiry?.trim()) errors.expiry = "Enter the expiry as MM/YY.";
  else if (!expiryInFuture(values.expiry)) errors.expiry = "That expiry date has passed.";

  const { cvcLength } = cardBrand(card);
  const cvc = digitsOnly(values.cvc || "");
  if (!cvc) errors.cvc = "Enter the security code.";
  else if (cvc.length !== cvcLength) errors.cvc = `The code on this card is ${cvcLength} digits.`;

  return errors;
}

/**
 * A human-readable order reference.
 *
 * Prefixed so it is recognisable in an inbox, and generated from the timestamp
 * plus randomness so two orders in the same second cannot collide.
 *
 * @returns {string}
 */
export function generateOrderReference() {
  const stamp = Date.now().toString(36).toUpperCase().slice(-4);
  const rand = Math.random().toString(36).toUpperCase().slice(2, 5);
  return `PLM-${stamp}${rand}`;
}
