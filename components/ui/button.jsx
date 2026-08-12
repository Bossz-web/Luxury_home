import Link from "next/link";

import { cn } from "@/lib/utils";

/**
 * The house button.
 *
 * Square corners, tracked caps, no gradient and no shadow — a pressed stamp
 * rather than a glossy control. Three variants only, because a fourth would be
 * a decision nobody made on purpose.
 *
 * Renders an `<a>` when `href` is passed and a `<button>` otherwise, so a link
 * is never faked with a click handler. Both paths share one class string.
 */

const base =
  "inline-flex items-center justify-center gap-2 border font-mono text-label uppercase transition-colors duration-200 ease-draft disabled:pointer-events-none disabled:opacity-45";

const variants = {
  /* Ink on paper, inverted. The one high-contrast call to action per view. */
  solid: "border-ink bg-ink text-paper hover:bg-slate hover:border-slate",
  /* The default: a drawn outline, the way a pattern piece is drawn. */
  outline: "border-ink/25 bg-transparent text-ink hover:border-ink hover:bg-ink/5",
  /* No border at all — for tertiary actions inside dense spec panels. */
  quiet: "border-transparent bg-transparent text-slate hover:text-ink hover:bg-ink/5",
};

const sizes = {
  sm: "h-9 px-3.5",
  md: "h-11 px-5",
  lg: "h-14 px-7 text-label-lg",
};

/**
 * @param {Object} props
 * @param {"solid" | "outline" | "quiet"} [props.variant]
 * @param {"sm" | "md" | "lg"} [props.size]
 * @param {string} [props.href] When set, renders a link instead of a button.
 * @param {string} [props.className]
 * @param {React.ReactNode} props.children
 */
export function Button({
  variant = "outline",
  size = "md",
  href,
  className,
  children,
  ...rest
}) {
  const classes = cn(base, variants[variant], sizes[size], className);

  if (href) {
    /* Internal routes go through next/link; anything external or a fragment
     * stays a plain anchor so the router does not try to prefetch it. */
    const external = /^(https?:|mailto:|tel:|#)/.test(href);
    if (external) {
      return (
        <a href={href} className={classes} {...rest}>
          {children}
        </a>
      );
    }
    return (
      <Link href={href} className={classes} {...rest}>
        {children}
      </Link>
    );
  }

  return (
    <button type="button" className={classes} {...rest}>
      {children}
    </button>
  );
}
