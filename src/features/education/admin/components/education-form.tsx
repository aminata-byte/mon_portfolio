"use client";

import { FormFeedback } from "@/components/admin/form-feedback";
import { useAdminForm } from "@/components/admin/use-admin-form";
import { Button } from "@/components/ui/button";
import { TextAreaField, TextField } from "@/components/ui/field";
import { PeriodFields } from "@/features/periods/period-fields";
import { EDUCATION_LIMITS as L, type EducationFormState } from "../limits";

export type EducationFormDefaults = {
  degree: string;
  field: string;
  institution: string;
  description: string;
  startDate: string;
  endDate: string;
  isCurrent: boolean;
};

export const EMPTY_EDUCATION: EducationFormDefaults = {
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

  return (
    <form
      ref={formRef}
      onSubmit={onSubmit}
      aria-busy={pending}
      className="flex max-w-3xl flex-col gap-8"
    >
      <FormFeedback state={state} feedbackRef={feedbackRef} />
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField
          id="formation-diplome"
          name="degree"
          label="Diplôme"
          required
          minLength={L.degree.min}
          maxLength={L.degree.max}
          hint="Ex. Licence 3."
          defaultValue={defaults.degree}
          error={fieldErrors.degree}
        />
        <TextField
          id="formation-specialite"
          name="field"
          label="Spécialité"
          maxLength={L.field.max}
          hint="Ex. Génie Logiciel. Affiché « Licence 3 en Génie Logiciel »."
          defaultValue={defaults.field}
          error={fieldErrors.field}
        />
      </div>
      <TextField
        id="formation-etablissement"
        name="institution"
        label="Établissement"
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
      <div className="flex flex-col gap-2">
        <PeriodFields
          idPrefix="formation"
          defaults={defaults}
          currentLabel="Formation en cours"
          errors={fieldErrors}
        />
        <p className="text-sm text-ink-muted">Le site affiche uniquement les années.</p>
      </div>
      <div>
        <Button type="submit" disabled={pending}>
          {pending ? "Enregistrement…" : submitLabel}
        </Button>
      </div>
    </form>
  );
}
