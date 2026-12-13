"use client";

import { useState } from "react";
import { TextField } from "@/components/ui/field";
import type { PeriodField } from "./schema";

/** Début, fin et « en cours » : cocher « en cours » désactive et vide la date de fin. */
export function PeriodFields({
  idPrefix,
  defaults,
  currentLabel,
  errors,
}: {
  idPrefix: string;
  defaults: { startDate: string; endDate: string; isCurrent: boolean };
  currentLabel: string;
  errors: Partial<Record<PeriodField, string>>;
}) {
  const [isCurrent, setIsCurrent] = useState(defaults.isCurrent);

  return (
    <fieldset className="flex flex-col gap-5">
      <legend className="mb-5 text-xs font-medium tracking-[0.2em] text-ink-muted uppercase">
        Période
      </legend>
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField
          id={`${idPrefix}-debut`}
          name="startDate"
          type="month"
          label="Début"
          required
          hint="Mois et année."
          defaultValue={defaults.startDate}
          error={errors.startDate}
        />
        <TextField
          id={`${idPrefix}-fin`}
          name="endDate"
          type="month"
          label="Fin"
          required={!isCurrent}
          disabled={isCurrent}
          hint={isCurrent ? "Sans objet : en cours." : "Mois et année."}
          defaultValue={defaults.endDate}
          error={errors.endDate}
        />
      </div>
      <label className="flex items-center gap-3 text-sm text-ink">
        <input
          type="checkbox"
          name="isCurrent"
          checked={isCurrent}
          onChange={(event) => setIsCurrent(event.target.checked)}
          className="size-4 accent-navy"
        />
        {currentLabel}
      </label>
    </fieldset>
  );
}
