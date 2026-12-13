"use client";

import { FormFeedback } from "@/components/admin/form-feedback";
import { useAdminForm } from "@/components/admin/use-admin-form";
import { Button } from "@/components/ui/button";
import { TextAreaField, TextField } from "@/components/ui/field";
import { PeriodFields } from "@/features/periods/period-fields";
import { EXPERIENCE_LIMITS as L, type ExperienceFormState } from "../limits";

export type ExperienceFormDefaults = {
  role: string;
  organization: string;
  location: string;
  description: string;
  startDate: string;
  endDate: string;
  isCurrent: boolean;
};

export const EMPTY_EXPERIENCE: ExperienceFormDefaults = {
  role: "",
  organization: "",
  location: "",
  description: "",
  startDate: "",
  endDate: "",
  isCurrent: false,
};

export function ExperienceForm({
  action,
  defaults,
  submitLabel,
}: {
  action: (state: ExperienceFormState, form: FormData) => Promise<ExperienceFormState>;
  defaults: ExperienceFormDefaults;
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
          id="experience-poste"
          name="role"
          label="Poste"
          required
          minLength={L.role.min}
          maxLength={L.role.max}
          hint="Ex. Développeuse web fullstack (stagiaire)."
          defaultValue={defaults.role}
          error={fieldErrors.role}
        />
        <TextField
          id="experience-structure"
          name="organization"
          label="Structure"
          required
          minLength={L.organization.min}
          maxLength={L.organization.max}
          defaultValue={defaults.organization}
          error={fieldErrors.organization}
        />
      </div>
      <TextField
        id="experience-lieu"
        name="location"
        label="Lieu"
        maxLength={L.location.max}
        hint="Ex. Dakar, Sénégal."
        defaultValue={defaults.location}
        error={fieldErrors.location}
      />
      <TextAreaField
        id="experience-description"
        name="description"
        label="Description"
        required
        rows={6}
        minLength={L.description.min}
        maxLength={L.description.max}
        hint="Missions et réalisations. Les retours à la ligne sont conservés."
        defaultValue={defaults.description}
        error={fieldErrors.description}
      />
      <PeriodFields
        idPrefix="experience"
        defaults={defaults}
        currentLabel="Poste actuel (en cours)"
        errors={fieldErrors}
      />
      <div>
        <Button type="submit" disabled={pending}>
          {pending ? "Enregistrement…" : submitLabel}
        </Button>
      </div>
    </form>
  );
}
