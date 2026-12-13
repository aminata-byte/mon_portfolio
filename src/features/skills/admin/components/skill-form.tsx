"use client";

import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/field";
import { SKILL_LIMITS as L, type SkillField, type SkillFormState } from "../limits";
import { FormFeedback, VisibleCheckbox } from "@/components/admin/form-feedback";
import { useAdminForm } from "@/components/admin/use-admin-form";

/** Modification d'une compétence : nom, catégorie, visibilité. */
export function SkillForm({
  action,
  defaults,
  groups,
}: {
  action: (
    state: SkillFormState<SkillField>,
    form: FormData,
  ) => Promise<SkillFormState<SkillField>>;
  defaults: { name: string; groupId: string; isVisible: boolean };
  groups: { id: string; name: string }[];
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
      className="flex max-w-xl flex-col gap-5"
    >
      <FormFeedback state={state} feedbackRef={feedbackRef} />
      <TextField
        id="competence-nom"
        name="name"
        label="Nom"
        required
        maxLength={L.skillName.max}
        defaultValue={defaults.name}
        error={fieldErrors.name}
      />
      <div className="flex flex-col gap-2">
        <label htmlFor="competence-categorie" className="text-sm font-medium text-ink">
          Catégorie
        </label>
        <select
          id="competence-categorie"
          name="groupId"
          defaultValue={defaults.groupId}
          aria-invalid={fieldErrors.groupId ? true : undefined}
          aria-describedby={
            fieldErrors.groupId ? "competence-categorie-erreur" : "competence-categorie-aide"
          }
          className="min-h-11 w-full border border-ink/25 bg-ivory px-4 text-base text-ink hover:border-ink/50 focus-visible:border-ink aria-invalid:border-danger"
        >
          {groups.map((group) => (
            <option key={group.id} value={group.id}>
              {group.name}
            </option>
          ))}
        </select>
        {fieldErrors.groupId ? (
          <p id="competence-categorie-erreur" className="text-sm font-medium text-danger">
            {fieldErrors.groupId}
          </p>
        ) : (
          <p id="competence-categorie-aide" className="text-sm text-ink-muted">
            En changeant de catégorie, la compétence passe en dernière position.
          </p>
        )}
      </div>
      <VisibleCheckbox defaultChecked={defaults.isVisible} label="Visible sur le site" />
      <div>
        <Button type="submit" disabled={pending}>
          {pending ? "Enregistrement…" : "Enregistrer"}
        </Button>
      </div>
    </form>
  );
}
