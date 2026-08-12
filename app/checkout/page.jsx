import { CheckoutForm } from "@/components/checkout/checkout-form";

export const metadata = {
  title: "Checkout",
  description:
    "A demonstration checkout with real validation and no payment processor behind it.",
  robots: { index: false, follow: false },
};

/**
 * The checkout page.
 *
 * The header says what this is before anyone types a card number into it. A
 * portfolio build that mimics a real payment form without saying so is the one
 * thing on this site that could actually mislead someone, so the disclosure sits
 * above the form rather than in small print beneath it.
 */
export default function CheckoutPage() {
  return (
    <div className="container py-12 lg:py-16">
      <header className="max-w-3xl">
        <p className="eyebrow">Checkout</p>
        <h1 className="mt-5 font-display text-display-md uppercase text-ink">
          Nothing here
          <br />
          is charged.
        </h1>
        <p className="mt-6 max-w-prose text-[1.0625rem] leading-relaxed text-slate">
          This is a demonstration. There is no payment processor behind this
          page, nothing you type is stored or sent anywhere, and no money moves.
          The validation is the real thing though — the card number is checked
          against its own check digit, the expiry has to be in the future, and
          the security code has to be the right length for the issuer.
        </p>
      </header>

      <hr className="rule-line my-10" />

      <CheckoutForm />
    </div>
  );
}
