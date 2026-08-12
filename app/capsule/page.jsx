import { CapsuleBuilder } from "@/components/capsule/capsule-builder";

export const metadata = {
  title: "Capsule builder",
  description:
    "Assemble an outfit layer by layer and see whether the layers actually work over each other — checked against published chest measurements, not guesswork.",
};

export default function CapsulePage() {
  return (
    <div className="container py-12 lg:py-16">
      <header className="max-w-3xl">
        <p className="eyebrow">Capsule builder</p>
        <h1 className="mt-5 font-display text-display-md uppercase text-ink">
          Build it in
          <br />
          layers.
        </h1>
        <p className="mt-6 max-w-prose text-[1.0625rem] leading-relaxed text-slate">
          Pick one piece per layer. If you have entered your measurements, every
          slot sizes itself to you, and the layer check confirms each piece has
          enough room over the one beneath it — the arithmetic a lookbook can
          never do.
        </p>
      </header>

      <hr className="rule-line my-10" />

      <CapsuleBuilder />
    </div>
  );
}
