import { CartContents } from "@/components/cart/cart-contents";

export const metadata = {
  title: "Bag",
  description: "Everything in your bag, with the measurement behind each size.",
};

export default function CartPage() {
  return (
    <div className="container py-12 lg:py-16">
      <header className="max-w-3xl">
        <p className="eyebrow">Bag</p>
        <h1 className="mt-5 font-display text-display-md uppercase text-ink">
          Check the
          <br />
          measurements.
        </h1>
        <p className="mt-6 max-w-prose text-[1.0625rem] leading-relaxed text-slate">
          Each line prints the actual measurement of the size you chose, so you
          can hold it against something you already own before you buy.
        </p>
      </header>

      <hr className="rule-line my-10" />

      <CartContents />
    </div>
  );
}
