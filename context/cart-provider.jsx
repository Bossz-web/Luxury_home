"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

import { GARMENTS } from "@/content/garments";

/**
 * The bag.
 *
 * WHY A LINE IS SLUG + SIZE. Two sizes of the same garment are two different
 * things to pick, pack and return, so the line identity has to include the size.
 * Adding an L when an M is already in the bag must create a second line, not
 * increment the first.
 *
 * WHY ONLY IDENTIFIERS ARE STORED. The stored cart holds `{slug, size, qty}` and
 * nothing else. Prices and names are resolved from `content/garments.js` on
 * every read, so a stale cart in someone's browser can never resurrect an old
 * price — and a garment that has been withdrawn simply drops out instead of
 * rendering as a broken line.
 */

const STORAGE_KEY = "plumb.bag.v1";

const CartContext = createContext(/** @type {any} */ (null));

export function CartProvider({ children }) {
  /** @type {[{slug: string, size: string, qty: number}[], Function]} */
  const [lines, setLines] = useState([]);
  const [hydrated, setHydrated] = useState(false);
  const [open, setOpen] = useState(false);
  /** The last line added, so the drawer can say what just happened. */
  const [lastAdded, setLastAdded] = useState(null);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          /* Keep only well-formed lines — a hand-edited or half-written value
           * should not be able to crash the bag. */
          setLines(
            parsed.filter(
              (l) => l && typeof l.slug === "string" && typeof l.size === "string" && Number(l.qty) > 0,
            ),
          );
        }
      }
    } catch {
      /* An unreadable bag is an empty bag. */
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
    } catch {
      /* Storage unavailable; the bag still works for this session. */
    }
  }, [lines, hydrated]);

  const add = useCallback((slug, size, qty = 1) => {
    setLines((prev) => {
      const at = prev.findIndex((l) => l.slug === slug && l.size === size);
      if (at === -1) return [...prev, { slug, size, qty }];
      const next = [...prev];
      next[at] = { ...next[at], qty: next[at].qty + qty };
      return next;
    });
    setLastAdded({ slug, size });
    setOpen(true);
  }, []);

  const remove = useCallback((slug, size) => {
    setLines((prev) => prev.filter((l) => !(l.slug === slug && l.size === size)));
  }, []);

  const setQty = useCallback(
    (slug, size, qty) => {
      if (qty <= 0) {
        remove(slug, size);
        return;
      }
      setLines((prev) =>
        prev.map((l) => (l.slug === slug && l.size === size ? { ...l, qty: Math.min(qty, 9) } : l)),
      );
    },
    [remove],
  );

  const clear = useCallback(() => setLines([]), []);

  /**
   * Lines resolved against the catalogue. Anything whose garment no longer
   * exists is dropped here rather than rendered.
   */
  const items = useMemo(
    () =>
      lines
        .map((line) => {
          const garment = GARMENTS.find((g) => g.slug === line.slug);
          if (!garment) return null;
          return {
            ...line,
            garment,
            lineTotal: garment.price * line.qty,
            flat: garment.flat[line.size] ?? null,
          };
        })
        .filter(Boolean),
    [lines],
  );

  const count = useMemo(() => items.reduce((n, i) => n + i.qty, 0), [items]);
  const subtotal = useMemo(() => items.reduce((n, i) => n + i.lineTotal, 0), [items]);

  const value = useMemo(
    () => ({
      items,
      count,
      subtotal,
      hydrated,
      open,
      setOpen,
      lastAdded,
      add,
      remove,
      setQty,
      clear,
    }),
    [items, count, subtotal, hydrated, open, lastAdded, add, remove, setQty, clear],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}
