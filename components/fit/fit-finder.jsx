"use client";

import { useMemo } from "react";

import { FIT_PREFERENCES } from "@/content/garments";
import { BODY_LIMITS, toCm, toInches, validateBody } from "@/lib/fit";
import { cn } from "@/lib/utils";
import { ChoiceGroup, MeasurementField } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { useFit } from "@/context/fit-provider";

/**
 * Measurement entry.
 *
 * WHY THE HINTS ARE AS IMPORTANT AS THE FIELDS. The engine is only as good as
 * the numbers going into it, and the commonest cause of a wrong recommendation
 * is not a bad algorithm but a chest measured over a coat or a waist taken at
 * the belt rather than the natural waist. So every field carries the instruction
 * a tailor would give out loud.
 *
 * WHY NOTHING IS REQUIRED. Only the measurement that governs a category is ever
 * needed — chest for everything worn up top, seat for trousers. Asking for four
 * measurements before showing anything would lose people who only want a tee.
 *
 * Stored values are always centimetres; inches exist only at this edge.
 */

/** The tailor's instruction for each measurement. */
const HINTS = {
  chest: "Around the fullest part, tape level under the arms. Stand relaxed, breathe out.",
  waist: "At your natural waist — the narrowest point, usually above the navel. Not at the belt.",
  hip: "Around the fullest part of the seat, feet together.",
  height: "Without shoes, heels against the wall.",
};

const ORDER = ["chest", "waist", "hip", "height"];

/**
 * @param {Object} props
 * @param {boolean} [props.compact] Drops the heading and the height field.
 * @param {string} [props.className]
 */
export function FitFinder({ compact = false, className }) {
  const { profile, update, clear, hasProfile } = useFit();

  /* Validation always runs against centimetres, whatever the field displays. */
  const errors = useMemo(
    () =>
      validateBody({
        chest: profile.chest,
        waist: profile.waist,
        hip: profile.hip,
        height: profile.height,
      }),
    [profile.chest, profile.waist, profile.hip, profile.height],
  );

  const inches = profile.unit === "in";
  const fields = compact ? ["chest", "hip"] : ORDER;

  /** Convert a stored centimetre value into what the field should show. */
  const display = (cm) => (cm === "" ? "" : inches ? toInches(Number(cm)) : cm);

  /** Convert what was typed back into centimetres for storage. */
  const store = (field) => (value) =>
    update({ [field]: value === "" ? "" : inches ? toCm(Number(value)) : value });

  return (
    <div className={cn("flex flex-col gap-8", className)}>
      {!compact ? (
        <div className="flex flex-col gap-3">
          <p className="eyebrow">Your measurements</p>
          <p className="max-w-prose text-[0.9375rem] leading-relaxed text-slate">
            Enter what you know. Chest sizes everything worn on the upper body;
            seat sizes the trousers. These stay on this device — there is no
            account here and nothing is sent anywhere.
          </p>
        </div>
      ) : null}

      <ChoiceGroup
        legend="Units"
        options={[
          { key: "cm", label: "Centimetres" },
          { key: "in", label: "Inches" },
        ]}
        value={profile.unit}
        onChange={(unit) => update({ unit })}
      />

      <div className="grid gap-5 sm:grid-cols-2">
        {fields.map((field) => (
          <MeasurementField
            key={field}
            label={BODY_LIMITS[field].label}
            unit={profile.unit}
            value={display(profile[field])}
            onChange={store(field)}
            hint={HINTS[field]}
            error={errors[field]}
          />
        ))}
      </div>

      <ChoiceGroup
        legend="How you like it to sit"
        options={FIT_PREFERENCES.map((p) => ({ key: p.key, label: p.label, note: p.note }))}
        value={profile.preference}
        onChange={(preference) => update({ preference })}
        showNotes
      />

      {hasProfile ? (
        <div className="flex flex-wrap items-center gap-4">
          <Button variant="quiet" size="sm" onClick={clear}>
            Clear my measurements
          </Button>
          <p className="font-mono text-[0.75rem] text-slate">
            Saved on this device only.
          </p>
        </div>
      ) : null}
    </div>
  );
}
