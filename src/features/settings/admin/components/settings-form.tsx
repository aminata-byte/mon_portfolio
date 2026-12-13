"use client";

import { FormFeedback } from "@/components/admin/form-feedback";
import { useAdminForm } from "@/components/admin/use-admin-form";
import { Button } from "@/components/ui/button";
import { TextAreaField, TextField } from "@/components/ui/field";
import type { SocialLink } from "../../schemas";
import { SETTINGS_LIMITS as L, type SettingsFormState } from "../limits";

export type SettingsFormDefaults = {
  publicEmail: string;
  publicPhone: string;
  location: string;
  socialLinks: SocialLink[];
  seoTitle: string;
  seoDescription: string;
};

const legendClass = "mb-6 text-xs font-medium tracking-[0.2em] text-ink-muted uppercase";
const inputClass =
  "min-h-11 w-full border border-ink/25 bg-ivory px-4 text-base text-ink hover:border-ink/50 focus-visible:border-ink";

export function SettingsForm({
  action,
  defaults,
}: {
  action: (state: SettingsFormState, form: FormData) => Promise<SettingsFormState>;
  defaults: SettingsFormDefaults;
}) {
  const { state, pending, formRef, feedbackRef, onSubmit, fieldErrors } = useAdminForm(
    action,
    false,
  );
  const emptyRows = Math.max(
    0,
    Math.min(L.socialLinks.emptyRows, L.socialLinks.max - defaults.socialLinks.length),
  );
  const rows: SocialLink[] = [
    ...defaults.socialLinks,
    ...Array.from({ length: emptyRows }, () => ({ label: "", url: "" })),
  ];

  return (
    <form
      ref={formRef}
      onSubmit={onSubmit}
      aria-busy={pending}
      className="flex max-w-3xl flex-col gap-10"
    >
      <FormFeedback state={state} feedbackRef={feedbackRef} />

      <fieldset className="flex flex-col gap-6">
        <legend className={legendClass}>Coordonnées publiques</legend>
        <p className="text-sm text-ink-muted">
          Affichées dans la section Contact et le pied de page. Un champ vide n&apos;est pas
          affiché.
        </p>
        <TextField
          id="parametres-email"
          name="publicEmail"
          type="email"
          label="Email"
          maxLength={L.publicEmail.max}
          defaultValue={defaults.publicEmail}
          error={fieldErrors.publicEmail}
        />
        <div className="grid gap-6 sm:grid-cols-2">
          <TextField
            id="parametres-telephone"
            name="publicPhone"
            type="tel"
            label="Téléphone"
            hint="Ex. +221 77 000 00 00"
            defaultValue={defaults.publicPhone}
            error={fieldErrors.publicPhone}
          />
          <TextField
            id="parametres-localisation"
            name="location"
            label="Localisation"
            maxLength={L.location.max}
            hint="Ex. Dakar, Sénégal"
            defaultValue={defaults.location}
            error={fieldErrors.location}
          />
        </div>
      </fieldset>

      <fieldset
        className="flex flex-col gap-4"
        aria-describedby={
          fieldErrors.socialLinks ? "parametres-liens-erreur" : "parametres-liens-aide"
        }
      >
        <legend className={legendClass}>Liens professionnels</legend>
        <p id="parametres-liens-aide" className="text-sm text-ink-muted">
          Libellé (ex. LinkedIn) et adresse en https://. Une ligne vide est ignorée ; videz une
          ligne pour retirer le lien. {L.socialLinks.max} liens maximum.
        </p>
        {fieldErrors.socialLinks && (
          <p id="parametres-liens-erreur" className="text-sm font-medium text-danger">
            {fieldErrors.socialLinks}
          </p>
        )}
        <ol className="flex flex-col gap-4">
          {rows.map((link, index) => (
            <li
              key={`${index}-${link.url}`}
              className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]"
            >
              <div className="flex flex-col gap-1">
                <label htmlFor={`lien-libelle-${index}`} className="text-sm text-ink">
                  Lien {index + 1} — libellé
                </label>
                <input
                  id={`lien-libelle-${index}`}
                  name="socialLabel"
                  maxLength={L.socialLabel.max}
                  defaultValue={link.label}
                  className={inputClass}
                />
              </div>
              <div className="flex flex-col gap-1">
                <label htmlFor={`lien-adresse-${index}`} className="text-sm text-ink">
                  Lien {index + 1} — adresse
                </label>
                <input
                  id={`lien-adresse-${index}`}
                  name="socialUrl"
                  type="url"
                  inputMode="url"
                  placeholder="https://"
                  maxLength={L.socialUrl.max}
                  defaultValue={link.url}
                  className={inputClass}
                />
              </div>
            </li>
          ))}
        </ol>
      </fieldset>

      <fieldset className="flex flex-col gap-6">
        <legend className={legendClass}>Référencement et partage</legend>
        <p className="text-sm text-ink-muted">
          Titre et description de la page d&apos;accueil dans Google et lors d&apos;un partage
          (LinkedIn, WhatsApp…). Vides : valeurs par défaut.
        </p>
        <TextField
          id="parametres-seo-titre"
          name="seoTitle"
          label="Titre"
          maxLength={L.seoTitle.max}
          hint={`${L.seoTitle.max} caractères maximum.`}
          defaultValue={defaults.seoTitle}
          error={fieldErrors.seoTitle}
        />
        <TextAreaField
          id="parametres-seo-description"
          name="seoDescription"
          label="Description"
          rows={3}
          maxLength={L.seoDescription.max}
          hint={`${L.seoDescription.max} caractères maximum.`}
          defaultValue={defaults.seoDescription}
          error={fieldErrors.seoDescription}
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
