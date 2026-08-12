"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "@/lib/utils";
import { useCart } from "@/context/cart-provider";
import { useFit } from "@/context/fit-provider";

/**
 * The header.
 *
 * WHY THE MEASUREMENT SITS IN THE NAV. On a site whose premise is sizing by
 * measurement, the wordmark's neighbour should be the wearer's own chest figure
 * — it makes the profile a persistent, editable fact rather than a form they
 * filled in once. When it is empty the slot invites the measurement instead.
 *
 * The current section is marked with `aria-current="page"` and an underline, so
 * position is not conveyed by colour alone.
 */

const NAV = [
  { href: "/collection", label: "Collection" },
  { href: "/fit", label: "Fit" },
  { href: "/capsule", label: "Capsule" },
  { href: "/about", label: "House" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const { count, setOpen } = useCart();
  const { profile, hasProfile, hydrated } = useFit();

  const [menuOpen, setMenuOpen] = useState(false);

  /* Close the mobile menu whenever the route changes — leaving it open over the
   * new page is the classic mobile-nav bug. */
  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  const isCurrent = (href) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className="sticky top-0 z-40 border-b border-rule bg-paper/92 backdrop-blur-sm">
      <a
        href="#main"
        className="sr-only not-sr-only-focus focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:border focus:border-ink focus:bg-paper focus:px-3 focus:py-2 focus:font-mono focus:text-label focus:uppercase"
      >
        Skip to content
      </a>

      <div className="container flex h-16 items-center justify-between gap-6">
        {/* Wordmark. Set in tracked caps with a plumb-line glyph, which is the
          * name doing double duty as a mark. */}
        <Link
          href="/"
          className="flex items-baseline gap-2 font-display text-[1.125rem] uppercase leading-none tracking-[0.12em] text-ink"
        >
          <span aria-hidden="true" className="font-mono text-[0.875rem] text-chalk">
            ⌷
          </span>
          PLUMB
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-7 md:flex">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isCurrent(item.href) ? "page" : undefined}
              className={cn(
                "font-mono text-label uppercase transition-colors duration-200 ease-draft",
                isCurrent(item.href)
                  ? "text-ink underline decoration-chalk decoration-2 underline-offset-[6px]"
                  : "text-slate hover:text-ink",
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          {/* The wearer's own measurement, in the chrome. */}
          {hydrated ? (
            <Link
              href="/fit"
              className="hidden border border-rule px-2.5 py-1.5 font-mono text-[0.6875rem] tabular-nums text-slate transition-colors hover:border-ink/40 hover:text-ink sm:block"
            >
              {hasProfile && profile.chest !== "" ? (
                <>
                  <span className="uppercase tracking-[0.12em]">Chest</span>{" "}
                  <span className="text-ink">
                    {profile.unit === "in"
                      ? `${Math.round((Number(profile.chest) / 2.54) * 10) / 10}"`
                      : `${profile.chest}cm`}
                  </span>
                </>
              ) : (
                <span className="uppercase tracking-[0.12em]">Add measurements</span>
              )}
            </Link>
          ) : (
            /* Reserve the slot so the header does not shift once storage is read. */
            <span aria-hidden="true" className="hidden h-[30px] w-[9.5rem] sm:block" />
          )}

          <button
            type="button"
            onClick={() => setOpen(true)}
            className="border border-ink/25 px-3 py-1.5 font-mono text-label uppercase text-ink transition-colors hover:border-ink hover:bg-ink/5"
          >
            Bag
            <span className="ml-1.5 tabular-nums text-slate">{count}</span>
          </button>

          <button
            type="button"
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            onClick={() => setMenuOpen((v) => !v)}
            className="border border-ink/25 px-3 py-1.5 font-mono text-label uppercase text-ink transition-colors hover:border-ink md:hidden"
          >
            {menuOpen ? "Close" : "Menu"}
          </button>
        </div>
      </div>

      {/* Mobile navigation. Removed from the tree when closed rather than hidden
        * with opacity, so it is never a focus trap. */}
      {menuOpen ? (
        <nav
          id="mobile-nav"
          aria-label="Main"
          className="animate-rise-in border-t border-rule bg-paper md:hidden"
        >
          <ul className="container flex flex-col py-2">
            {NAV.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={isCurrent(item.href) ? "page" : undefined}
                  className={cn(
                    "block border-b border-rule/60 py-3.5 font-mono text-label-lg uppercase",
                    isCurrent(item.href) ? "text-ink" : "text-slate",
                  )}
                >
                  {isCurrent(item.href) ? (
                    <span aria-hidden="true" className="mr-2 text-chalk">
                      ▸
                    </span>
                  ) : null}
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}
    </header>
  );
}
