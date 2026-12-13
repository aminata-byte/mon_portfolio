"use client";

import { Button } from "@/components/ui/button";
import { TextAreaField, TextField } from "@/components/ui/field";
import { SKILL_LIMITS as L, type SkillFormState, type SkillGroupField } from "../limits";
import { FormFeedback, VisibleCheckbox } from "@/components/admin/form-feedback";
import { useAdminForm } from "@/components/admin/use-admin-form";

type Defaults = { name: string; description: string; isVisible: boolean };

/** Création (remise à zéro après succès) ou modification d'une catégorie. */
export function SkillGroupForm({
  action,
  defaults = { name: "", description: "", isVisible: true },
  submitLabel,
  idPrefix,
}: {
  action: (
    state: SkillFormState<SkillGroupField>,
    form: FormData,
  ) => Promise<SkillFormState<SkillGroupField>>;
  defaults?: Defaults;
  submitLabel: string;
  idPrefix: string;
}) {
  const creating = defaults.name === "";
  const { state, pending, formRef, feedbackRef, onSubmit, fieldErrors } = useAdminForm(
    action,
    creating,
  );

  return (
    <form
      ref={formRef}
      onSubmit={onSubmit}
      aria-busy={pending}
      className="flex max-w-xl flex-col gap-5"
    >
      <FormFeedback state={state} feedbackRef={feedbackRef} />
      <TextField
        id={`${idPrefix}-nom`}
        name="name"
        label="Nom de la catégorie"
        required
        minLength={L.groupName.min}
        maxLength={L.groupName.max}
        defaultValue={defaults.name}
        error={fieldErrors.name}
      />
      <TextAreaField
        id={`${idPrefix}-description`}
        name="description"
        label="Description"
        rows={2}
        maxLength={L.groupDescription.max}
        hint="Une phrase courte affichée sous le titre de la catégorie."
        defaultValue={defaults.description}
        error={fieldErrors.description}
      />
      <VisibleCheckbox defaultChecked={defaults.isVisible} label="Visible sur le site" />
      <div>
        <Button type="submit" disabled={pending}>
          {pending ? "Enregistrement…" : submitLabel}
        </Button>
      </div>
    </form>
  );
}
