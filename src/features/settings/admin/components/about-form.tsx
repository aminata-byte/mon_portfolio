"use client";

import { FormFeedback } from "@/components/admin/form-feedback";
import { useAdminForm } from "@/components/admin/use-admin-form";
import { Button } from "@/components/ui/button";
import { TextAreaField, TextField } from "@/components/ui/field";
import { SETTINGS_LIMITS as L, type AboutFormState } from "../limits";

export function AboutForm({
  action,
  defaults,
}: {
  action: (state: AboutFormState, form: FormData) => Promise<AboutFormState>;
  defaults: { tagline: string; availability: string; shortBio: string };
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
      className="flex max-w-3xl flex-col gap-10"
    >
      <FormFeedback state={state} feedbackRef={feedbackRef} />
      <fieldset className="flex flex-col gap-6">
        <legend className="mb-6 text-xs font-medium tracking-[0.2em] text-ink-muted uppercase">
          Hero (haut de page)
        </legend>
        <TextAreaField
          id="apropos-accroche"
          name="tagline"
          label="Accroche"
          required
          rows={3}
          minLength={L.tagline.min}
          maxLength={L.tagline.max}
          hint={`Phrase sous ton nom. ${L.tagline.max} caractères maximum.`}
          defaultValue={defaults.tagline}
          error={fieldErrors.tagline}
        />
        <TextField
          id="apropos-disponibilite"
          name="availability"
          label="Disponibilité"
          maxLength={L.availability.max}
          hint="Ex. Disponible pour un stage ou une alternance. Laisser vide pour masquer la ligne."
          defaultValue={defaults.availability}
          error={fieldErrors.availability}
        />
      </fieldset>
      <fieldset className="flex flex-col gap-6">
        <legend className="mb-6 text-xs font-medium tracking-[0.2em] text-ink-muted uppercase">
          Section « À propos »
        </legend>
        <TextAreaField
          id="apropos-presentation"
          name="shortBio"
          label="Présentation"
          required
          rows={10}
          minLength={L.shortBio.min}
          maxLength={L.shortBio.max}
          hint="Laisser une ligne vide entre deux paragraphes."
          defaultValue={defaults.shortBio}
          error={fieldErrors.shortBio}
        />
      </fieldset>
      <div>
        <Button type="submit" disabled={pending}>
          {pending ? "Enregistrement…" : "Enregistrer"}
        </Button>
      </div>
    </form>
  );
}
