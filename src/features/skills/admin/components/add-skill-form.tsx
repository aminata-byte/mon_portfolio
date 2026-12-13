"use client";

import { Button } from "@/components/ui/button";
import { SKILL_LIMITS as L, type SkillField, type SkillFormState } from "../limits";
import { useAdminForm } from "@/components/admin/use-admin-form";

/** Ajout rapide d'une compétence en fin de catégorie, depuis la liste. */
export function AddSkillForm({
  action,
  groupId,
  groupName,
}: {
  action: (
    state: SkillFormState<SkillField>,
    form: FormData,
  ) => Promise<SkillFormState<SkillField>>;
  groupId: string;
  groupName: string;
}) {
  const { state, pending, formRef, feedbackRef, onSubmit, fieldErrors } = useAdminForm(
    action,
    true,
  );
  const id = `ajout-${groupId}`;
  const error =
    fieldErrors.name ?? fieldErrors.groupId ?? (state.status === "error" ? state.message : null);

  return (
    <form ref={formRef} onSubmit={onSubmit} aria-busy={pending} className="flex flex-col gap-2">
      <input type="hidden" name="groupId" value={groupId} />
      <label htmlFor={id} className="text-sm font-medium text-ink">
        Ajouter une compétence à « {groupName} »
      </label>
      <div className="flex flex-wrap gap-3">
        <input
          id={id}
          name="name"
          required
          maxLength={L.skillName.max}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-erreur` : undefined}
          className="min-h-11 w-full max-w-xs border border-ink/25 bg-ivory px-4 text-base text-ink hover:border-ink/50 focus-visible:border-ink aria-invalid:border-danger"
        />
        <Button type="submit" variant="outline" disabled={pending}>
          {pending ? "Ajout…" : "Ajouter"}
        </Button>
      </div>
      <div ref={feedbackRef} tabIndex={-1} role="status" className="outline-offset-4 empty:hidden">
        {error && (
          <p id={`${id}-erreur`} className="text-sm font-medium text-danger">
            {error}
          </p>
        )}
        {state.status === "success" && <p className="text-sm text-ink-muted">{state.message}</p>}
      </div>
    </form>
  );
}
