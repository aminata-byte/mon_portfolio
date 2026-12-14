"use client";

import { useState } from "react";
import { FormFeedback } from "@/components/admin/form-feedback";
import { useAdminForm } from "@/components/admin/use-admin-form";
import { Button } from "@/components/ui/button";
import { TextAreaField, TextField } from "@/components/ui/field";
import { PeriodFields } from "@/features/periods/period-fields";
import { EDUCATION_LIMITS as L, type EducationFormState, type EducationKind } from "../limits";

export type EducationFormDefaults = {
  kind: EducationKind;
  degree: string;
  field: string;
  institution: string;
  description: string;
  startDate: string;
  endDate: string;
  isCurrent: boolean;
};

export const EMPTY_EDUCATION: EducationFormDefaults = {
  kind: "DEGREE",
  degree: "",
  field: "",
  institution: "",
  description: "",
  startDate: "",
  endDate: "",
  isCurrent: false,
};

export function EducationForm({
  action,
  defaults,
  submitLabel,
}: {
  action: (state: EducationFormState, form: FormData) => Promise<EducationFormState>;
  defaults: EducationFormDefaults;
  submitLabel: string;
}) {
  const { state, pending, formRef, feedbackRef, onSubmit, fieldErrors } = useAdminForm(
    action,
    false,
  );
  const [kind, setKind] = useState<EducationKind>(defaults.kind);
  const isCertification = kind === "CERTIFICATION";

  return (
    <form
      ref={formRef}
      onSubmit={onSubmit}
      aria-busy={pending}
      className="flex max-w-3xl flex-col gap-8"
    >
      <FormFeedback state={state} feedbackRef={feedbackRef} />
      <fieldset className="flex flex-col gap-3">
        <legend className="mb-3 text-xs font-medium tracking-[0.2em] text-ink-muted uppercase">
          Type
        </legend>
        <div className="flex flex-wrap gap-x-8 gap-y-3">
          {(
            [
              ["DEGREE", "Diplôme", "avec une période (début, fin)"],
              ["CERTIFICATION", "Certification", "date d'obtention facultative"],
            ] as const
          ).map(([value, label, detail]) => (
            <label key={value} className="flex items-center gap-3 text-sm text-ink">
              <input
                type="radio"
                name="kind"
                value={value}
                checked={kind === value}
                onChange={() => setKind(value)}
                className="size-4 accent-navy"
              />
              <span>
                {label} <span className="text-ink-muted">— {detail}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField
          id="formation-diplome"
          name="degree"
          label={isCertification ? "Certification" : "Diplôme"}
          required
          minLength={L.degree.min}
          maxLength={L.degree.max}
          hint={isCertification ? "Ex. Python Essentials." : "Ex. Licence 3."}
          defaultValue={defaults.degree}
          error={fieldErrors.degree}
        />
        {!isCertification && (
          <TextField
            id="formation-specialite"
            name="field"
            label="Spécialité"
            maxLength={L.field.max}
            hint="Ex. Génie Logiciel. Affiché « Licence 3 en Génie Logiciel »."
            defaultValue={defaults.field}
            error={fieldErrors.field}
          />
        )}
      </div>
      <TextField
        id="formation-etablissement"
        name="institution"
        label={isCertification ? "Organisme" : "Établissement"}
        required
        minLength={L.institution.min}
        maxLength={L.institution.max}
        defaultValue={defaults.institution}
        error={fieldErrors.institution}
      />
      <TextAreaField
        id="formation-description"
        name="description"
        label="Description"
        rows={4}
        maxLength={L.description.max}
        hint="Matières, projet de fin d'études, mention… Les retours à la ligne sont conservés."
        defaultValue={defaults.description}
        error={fieldErrors.description}
      />
      {isCertification ? (
        <TextField
          id="formation-obtention"
          name="startDate"
          type="month"
          label="Date d'obtention"
          hint="Laisser vide : le site affiche « Certification » sans année."
          defaultValue={defaults.startDate}
          error={fieldErrors.startDate}
        />
      ) : (
        <div className="flex flex-col gap-2">
          <PeriodFields
            idPrefix="formation"
            defaults={defaults}
            currentLabel="Formation en cours"
            errors={fieldErrors}
          />
          <p className="text-sm text-ink-muted">Le site affiche uniquement les années.</p>
        </div>
      )}
      <div>
        <Button type="submit" disabled={pending}>
          {pending ? "Enregistrement…" : submitLabel}
        </Button>
      </div>
    </form>
  );
}
