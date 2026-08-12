"use client";

import { useMemo, useState } from "react";
import Link from "next/link";

import { formatPrice } from "@/lib/utils";
import {
  cardBrand,
  digitsOnly,
  formatCardNumber,
  formatExpiry,
  generateOrderReference,
  luhn,
  validateCheckout,
} from "@/lib/validation";
import { Button } from "@/components/ui/button";
import { TechnicalFlat } from "@/components/garment/technical-flat";
import { useCart } from "@/context/cart-provider";

/**
 * The checkout.
 *
 * WHAT IS REAL HERE. The form validates properly — Luhn on the card, an expiry
 * that must be in the future, a CVC length that depends on the issuer — and the
 * order reference is generated correctly. What is not real is the payment: there
 * is no processor behind this page, and the copy says so plainly instead of
 * implying otherwise.
 *
 * WHAT HAPPENS ON SUBMIT. The order is placed into nothing but this session's
 * state, and the bag is cleared. A real deployment would swap the `onSubmit`
 * handler for a call to a payment provider's SDK — the form values would go to
 * that provider, never to this site's own server.
 */

export function CheckoutForm() {
  const { items, subtotal, clear, setOpen } = useCart();

  const [values, setValues] = useState({
    email: "",
    name: "",
    address: "",
    city: "",
    postcode: "",
    country: "",
    card: "",
    expiry: "",
    cvc: "",
  });

  const [touched, setTouched] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [placing, setPlacing] = useState(false);
  /* The placed order. Held here rather than derived from the cart, because
   * placing an order clears the cart — the confirmation has to remember the
   * total it charged. */
  const [placed, setPlaced] = useState(null);

  const errors = useMemo(() => validateCheckout(values), [values]);
  const brand = cardBrand(values.card);

  /* Only surface an error once its field has been touched or the form has been
   * submitted — showing everything on first focus is how checkout forms feel
   * hostile before anyone has typed anything. */
  const fieldError = (key) =>
    touched[key] || submitted ? errors[key] : undefined;

  const setField = (key) => (value) => {
    setValues((v) => ({ ...v, [key]: value }));
    setTouched((t) => ({ ...t, [key]: true }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);

    const errs = validateCheckout(values);
    if (Object.keys(errs).length > 0) {
      document.getElementById("checkout-errors")?.focus();
      return;
    }

    setPlacing(true);
    /* Capture the total before clearing, so the receipt is accurate. */
    const total = subtotal;

    window.setTimeout(() => {
      setPlacing(false);
      setPlaced({ reference: generateOrderReference(), total });
      clear();
      setOpen(false);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }, 900);
  };

  if (placed) {
    return (
      <div className="panel mx-auto max-w-xl p-8 text-center sm:p-10">
        <p className="eyebrow">Order placed</p>
        <p className="mt-4 font-display text-display-sm uppercase leading-tight text-ink">
          Thank you — this is a demonstration.
        </p>
        <p className="mx-auto mt-4 max-w-prose text-[0.9375rem] leading-relaxed text-slate">
          No payment was taken and nothing was sent anywhere. A real deployment
          would hand the card details straight to a payment provider and show
          your receipt here.
        </p>

        <dl className="mx-auto mt-8 flex max-w-sm flex-col gap-2 border-y border-rule py-5 font-mono text-spec">
          <div className="flex justify-between">
            <dt className="text-slate">Order reference</dt>
            <dd className="tabular-nums text-ink">{placed.reference}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-slate">Total</dt>
            <dd className="tabular-nums text-ink">{formatPrice(placed.total)}</dd>
          </div>
        </dl>

        <Button href="/collection" variant="outline" size="md" className="mt-8">
          Back to the collection
        </Button>
      </div>
    );
  }

  const inputClass = (key) =>
    `h-12 w-full border bg-card px-3.5 font-mono text-base tabular-nums text-ink transition-colors duration-200 ease-draft ${
      fieldError(key) ? "border-thread" : "border-rule focus:border-chalk"
    }`;

  return (
    <form onSubmit={handleSubmit} noValidate className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-16">
      <div className="flex flex-col gap-10">
        {/* Order summary — what is being paid for. */}
        <section aria-labelledby="order-heading">
          <h2 id="order-heading" className="font-display text-display-sm uppercase text-ink">
            Your order
          </h2>
          <ul className="mt-5 divide-y divide-rule border-y border-rule">
            {items.map((item) => (
              <li key={`${item.slug}-${item.size}`} className="flex items-center gap-4 py-4">
                <span className="draft-grid flex h-16 w-14 shrink-0 items-center justify-center border border-rule bg-card p-1.5 text-ink">
                  <TechnicalFlat slug={item.slug} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-display text-[0.9375rem] uppercase leading-tight tracking-tight text-ink">
                    {item.garment.name}
                  </p>
                  <p className="mt-0.5 font-mono text-[0.6875rem] text-slate">
                    {item.size} · ×{item.qty}
                  </p>
                </div>
                <span className="font-mono text-spec tabular-nums text-ink">
                  {formatPrice(item.lineTotal)}
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex justify-between">
            <span className="eyebrow text-ink">Total</span>
            <span className="font-mono text-[1.0625rem] tabular-nums text-ink">
              {formatPrice(subtotal)}
            </span>
          </div>
        </section>

        {/* Contact + shipping. */}
        <fieldset>
          <legend className="font-display text-display-sm uppercase text-ink">Contact &amp; delivery</legend>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="email" className="eyebrow text-ink">
                Email
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                value={values.email}
                onChange={(e) => setField("email")(e.target.value)}
                aria-invalid={fieldError("email") ? "true" : undefined}
                aria-describedby={fieldError("email") ? "email-error" : undefined}
                className={`${inputClass("email")} mt-2`}
              />
              {fieldError("email") ? <FieldError id="email-error" message={fieldError("email")} /> : null}
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="name" className="eyebrow text-ink">
                Full name
              </label>
              <input
                id="name"
                type="text"
                autoComplete="name"
                value={values.name}
                onChange={(e) => setField("name")(e.target.value)}
                aria-invalid={fieldError("name") ? "true" : undefined}
                aria-describedby={fieldError("name") ? "name-error" : undefined}
                className={`${inputClass("name")} mt-2`}
              />
              {fieldError("name") ? <FieldError id="name-error" message={fieldError("name")} /> : null}
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="address" className="eyebrow text-ink">
                Address
              </label>
              <input
                id="address"
                type="text"
                autoComplete="street-address"
                value={values.address}
                onChange={(e) => setField("address")(e.target.value)}
                aria-invalid={fieldError("address") ? "true" : undefined}
                aria-describedby={fieldError("address") ? "address-error" : undefined}
                className={`${inputClass("address")} mt-2`}
              />
              {fieldError("address") ? <FieldError id="address-error" message={fieldError("address")} /> : null}
            </div>

            <div>
              <label htmlFor="city" className="eyebrow text-ink">
                City
              </label>
              <input
                id="city"
                type="text"
                autoComplete="address-level2"
                value={values.city}
                onChange={(e) => setField("city")(e.target.value)}
                aria-invalid={fieldError("city") ? "true" : undefined}
                aria-describedby={fieldError("city") ? "city-error" : undefined}
                className={`${inputClass("city")} mt-2`}
              />
              {fieldError("city") ? <FieldError id="city-error" message={fieldError("city")} /> : null}
            </div>

            <div>
              <label htmlFor="postcode" className="eyebrow text-ink">
                Postcode / ZIP
              </label>
              <input
                id="postcode"
                type="text"
                autoComplete="postal-code"
                value={values.postcode}
                onChange={(e) => setField("postcode")(e.target.value)}
                aria-invalid={fieldError("postcode") ? "true" : undefined}
                aria-describedby={fieldError("postcode") ? "postcode-error" : undefined}
                className={`${inputClass("postcode")} mt-2`}
              />
              {fieldError("postcode") ? <FieldError id="postcode-error" message={fieldError("postcode")} /> : null}
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="country" className="eyebrow text-ink">
                Country
              </label>
              <select
                id="country"
                value={values.country}
                onChange={(e) => setField("country")(e.target.value)}
                aria-invalid={fieldError("country") ? "true" : undefined}
                aria-describedby={fieldError("country") ? "country-error" : undefined}
                className={inputClass("country")}
                style={{ marginTop: "0.5rem" }}
              >
                <option value="">Choose a country…</option>
                <option>Nigeria</option>
                <option>United Kingdom</option>
                <option>United States</option>
                <option>Other</option>
              </select>
              {fieldError("country") ? <FieldError id="country-error" message={fieldError("country")} /> : null}
            </div>
          </div>
        </fieldset>

        {/* Payment. */}
        <fieldset>
          <legend className="font-display text-display-sm uppercase text-ink">Payment</legend>

          <p className="mt-3 max-w-prose text-[0.8125rem] leading-relaxed text-slate">
            A demonstration checkout — nothing typed here is stored, transmitted
            or charged. The validation is real: the card number is checked with
            Luhn, the expiry must be in the future, and the security code must
            match its issuer.
          </p>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="card" className="eyebrow text-ink">
                Card number
              </label>
              <input
                id="card"
                type="text"
                inputMode="numeric"
                autoComplete="cc-number"
                value={values.card}
                onChange={(e) => setField("card")(formatCardNumber(e.target.value))}
                placeholder="0000 0000 0000 0000"
                aria-invalid={fieldError("card") ? "true" : undefined}
                aria-describedby={fieldError("card") ? "card-error" : undefined}
                className={`${inputClass("card")} mt-2`}
              />
              <div className="mt-1.5 flex justify-between gap-3">
                <span className="font-mono text-[0.6875rem] text-slate">{brand.brand}</span>
                <span className="font-mono text-[0.6875rem] text-slate">
                  {values.card && !luhn(values.card) ? "check digit: pending…" : ""}
                </span>
              </div>
              {fieldError("card") ? <FieldError id="card-error" message={fieldError("card")} /> : null}
            </div>

            <div>
              <label htmlFor="expiry" className="eyebrow text-ink">
                Expiry
              </label>
              <input
                id="expiry"
                type="text"
                inputMode="numeric"
                autoComplete="cc-exp"
                value={values.expiry}
                onChange={(e) => setField("expiry")(formatExpiry(e.target.value))}
                placeholder="MM/YY"
                aria-invalid={fieldError("expiry") ? "true" : undefined}
                aria-describedby={fieldError("expiry") ? "expiry-error" : undefined}
                className={`${inputClass("expiry")} mt-2`}
              />
              {fieldError("expiry") ? <FieldError id="expiry-error" message={fieldError("expiry")} /> : null}
            </div>

            <div>
              <label htmlFor="cvc" className="eyebrow text-ink">
                CVC
              </label>
              <input
                id="cvc"
                type="text"
                inputMode="numeric"
                autoComplete="cc-csc"
                value={values.cvc}
                onChange={(e) => setField("cvc")(digitsOnly(e.target.value).slice(0, 4))}
                placeholder="•••"
                aria-invalid={fieldError("cvc") ? "true" : undefined}
                aria-describedby={fieldError("cvc") ? "cvc-error" : undefined}
                className={`${inputClass("cvc")} mt-2`}
              />
              {fieldError("cvc") ? <FieldError id="cvc-error" message={fieldError("cvc")} /> : null}
            </div>
          </div>
        </fieldset>

        {/* The live region the submit handler focuses when validation fails. */}
        <p id="checkout-errors" tabIndex={-1} aria-live="polite" className="sr-only">
          {submitted && Object.keys(errors).length > 0
            ? `${Object.keys(errors).length} fields need attention.`
            : ""}
        </p>
      </div>

      <aside className="lg:sticky lg:top-24 lg:self-start">
        <div className="panel p-6">
          <p className="eyebrow text-ink">Total</p>
          <p className="mt-2 font-mono text-[1.375rem] tabular-nums text-ink">
            {formatPrice(subtotal)}
          </p>
          <p className="mt-1.5 font-mono text-[0.6875rem] text-slate">
            {items.length} {items.length === 1 ? "piece" : "pieces"} · shipping at checkout
          </p>

          <Button type="submit" variant="solid" size="lg" className="mt-6 w-full" disabled={placing || items.length === 0}>
            {placing ? "Placing…" : `Place order — ${formatPrice(subtotal)}`}
          </Button>

          {items.length === 0 ? (
            <p className="mt-4 text-[0.8125rem] leading-relaxed text-slate">
              Your bag is empty.{" "}
              <Link href="/collection" className="text-chalk underline decoration-chalk/40 underline-offset-4 hover:decoration-chalk">
                Back to the collection
              </Link>
              .
            </p>
          ) : null}

          <p className="mt-5 border-t border-rule pt-4 text-[0.8125rem] leading-relaxed text-slate">
            Demonstration build. No payment is taken; no card data is stored or
            sent anywhere.
          </p>
        </div>
      </aside>
    </form>
  );
}

/** Field-level error, with the same caret as the fit finder. */
function FieldError({ id, message }) {
  return (
    <p id={id} className="mt-2 flex gap-1.5 font-mono text-[0.75rem] leading-snug text-thread">
      <span aria-hidden="true">↳</span>
      <span>{message}</span>
    </p>
  );
}
