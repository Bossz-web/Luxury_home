"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

/**
 * The wearer's measurement profile.
 *
 * WHY THIS IS GLOBAL. The point of measuring once is measuring once. If the
 * profile lived on the fit page, every product page would ask again and the
 * feature would be a novelty instead of infrastructure. Held here, a size
 * recommendation can appear on any garment the moment a chest measurement
 * exists.
 *
 * WHY IT PERSISTS LOCALLY AND NOWHERE ELSE. Body measurements are personal. They
 * are kept in `localStorage` on the wearer's own device and are never sent
 * anywhere — there is no account, no analytics call, no server. `clear()` really
 * does remove them.
 */

const STORAGE_KEY = "plumb.fit.v1";

/**
 * @typedef {Object} FitProfile
 * @property {number | ""} chest
 * @property {number | ""} waist
 * @property {number | ""} hip
 * @property {number | ""} height
 * @property {"close" | "true" | "relaxed"} preference
 * @property {"cm" | "in"} unit
 */

/** @type {FitProfile} */
const EMPTY = {
  chest: "",
  waist: "",
  hip: "",
  height: "",
  preference: "true",
  unit: "cm",
};

const FitContext = createContext(/** @type {any} */ (null));

export function FitProvider({ children }) {
  const [profile, setProfile] = useState(EMPTY);
  /* Until the stored profile has been read, the tree must not claim there is no
   * profile — that would flash "measure yourself" at someone who already has.
   * Server and first client render both start unhydrated, so they agree. */
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        /* Merge onto EMPTY rather than trusting the stored shape — a profile
         * written by an older version may be missing keys added since. */
        setProfile({ ...EMPTY, ...parsed });
      }
    } catch {
      /* Corrupt or unavailable storage is not worth surfacing; an empty profile
       * is a working state, and the wearer can simply enter measurements. */
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
    } catch {
      /* Private browsing or a full quota. The profile still works for this
       * session, so there is nothing useful to tell the wearer. */
    }
  }, [profile, hydrated]);

  /** @param {Partial<FitProfile>} patch */
  const update = useCallback((patch) => {
    setProfile((prev) => ({ ...prev, ...patch }));
  }, []);

  const clear = useCallback(() => {
    setProfile(EMPTY);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* Nothing to clean up if storage was never available. */
    }
  }, []);

  /** Body measurements alone, in centimetres, for the fit engine. */
  const body = useMemo(
    () => ({
      chest: profile.chest === "" ? undefined : Number(profile.chest),
      waist: profile.waist === "" ? undefined : Number(profile.waist),
      hip: profile.hip === "" ? undefined : Number(profile.hip),
      height: profile.height === "" ? undefined : Number(profile.height),
    }),
    [profile.chest, profile.waist, profile.hip, profile.height],
  );

  const hasProfile = hydrated && (body.chest !== undefined || body.hip !== undefined);

  const value = useMemo(
    () => ({ profile, body, hasProfile, hydrated, update, clear }),
    [profile, body, hasProfile, hydrated, update, clear],
  );

  return <FitContext.Provider value={value}>{children}</FitContext.Provider>;
}

export function useFit() {
  const ctx = useContext(FitContext);
  if (!ctx) throw new Error("useFit must be used inside FitProvider");
  return ctx;
}
