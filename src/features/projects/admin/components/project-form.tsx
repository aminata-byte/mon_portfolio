"use client";

import Image from "next/image";
import {
  startTransition,
  useActionState,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import { Button } from "@/components/ui/button";
import { TextAreaField, TextField } from "@/components/ui/field";
import { IMAGE_UPLOAD } from "@/features/media/limits";
import { PROJECT_LIMITS as L, type ProjectFormState } from "../limits";

export type ProjectFormDefaults = {
  title: string;
  slug: string;
  excerpt: string;
  description: string;
  context: string;
  role: string;
  demoUrl: string;
  repositoryUrl: string;
  featured: boolean;
  sortOrder: number;
  technologyIds: string[];
  categoryIds: string[];
  cover: { url: string; alt: string } | null;
};

type Option = { id: string; name: string };

type ProjectFormProps = {
  action: (state: ProjectFormState, form: FormData) => Promise<ProjectFormState>;
  defaults: ProjectFormDefaults;
  technologies: Option[];
  categories: Option[];
  submitLabel: string;
};

const INITIAL: ProjectFormState = { status: "idle" };

/**
 * Formulaire projet (création et modification). Validation native pour l'UX,
 * validation stricte côté serveur ; le texte saisi est conservé en cas d'erreur.
 */
export function ProjectForm({
  action,
  defaults,
  technologies,
  categories,
  submitLabel,
}: ProjectFormProps) {
  const [state, formAction, pending] = useActionState(action, INITIAL);
  const feedbackRef = useRef<HTMLDivElement>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);
  const removeCoverRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  // État du formulaire au moment du choix de l'image : l'aperçu disparaît après un enregistrement réussi.
  const [previewFor, setPreviewFor] = useState<ProjectFormState | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const errors = state.status === "error" ? state.fieldErrors : {};
  const shownPreview =
    preview && (previewFor === state || state.status === "error") ? preview : null;

  useEffect(() => {
    if (state.status !== "idle") feedbackRef.current?.focus();
    // Après un enregistrement réussi, l'image envoyée ne doit pas être renvoyée au suivant.
    if (state.status === "success") {
      if (coverInputRef.current) coverInputRef.current.value = "";
      if (removeCoverRef.current) removeCoverRef.current.checked = false;
    }
  }, [state]);

  useEffect(
    () => () => {
      if (preview) URL.revokeObjectURL(preview);
    },
    [preview],
  );

  function onCoverChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    setFileError(null);
    setPreview(null);
    if (!file) return;
    if (file.size > IMAGE_UPLOAD.maxBytes) {
      setFileError(`L'image dépasse ${IMAGE_UPLOAD.maxLabel}.`);
      event.target.value = "";
      return;
    }
    setPreview(URL.createObjectURL(file));
    setPreviewFor(state);
  }

  // Envoi manuel : l'attribut `action` viderait le formulaire même en cas d'erreur (React 19).
  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    startTransition(() => formAction(data));
  }

  return (
    <form onSubmit={onSubmit} aria-busy={pending} className="flex flex-col gap-10">
      <div ref={feedbackRef} tabIndex={-1} role="status" className="outline-offset-4 empty:hidden">
        {state.status === "error" && (
          <p className="border-l-2 border-danger pl-4 text-sm font-medium text-danger">
            {state.message}
          </p>
        )}
        {state.status === "success" && (
          <p className="border-l-2 border-gold-deep pl-4 text-sm text-ink">{state.message}</p>
        )}
      </div>

      <div className="grid gap-12 lg:grid-cols-[minmax(0,7fr)_minmax(0,4fr)]">
        <fieldset className="flex flex-col gap-6">
          <legend className="mb-6 text-xs font-medium tracking-[0.2em] text-ink-muted uppercase">
            Contenu
          </legend>
          <TextField
            id="title"
            name="title"
            label="Titre"
            required
            minLength={L.title.min}
            maxLength={L.title.max}
            defaultValue={defaults.title}
            error={errors.title}
          />
          <TextField
            id="slug"
            name="slug"
            label="Adresse de la page"
            hint="Ex. sunu-daara → /projets/sunu-daara. Laisser vide pour la déduire du titre."
            maxLength={L.slug.max}
            defaultValue={defaults.slug}
            error={errors.slug}
          />
          <TextAreaField
            id="excerpt"
            name="excerpt"
            label="Résumé"
            required
            rows={3}
            minLength={L.excerpt.min}
            maxLength={L.excerpt.max}
            hint="Affiché sur la carte du projet et pour les moteurs de recherche."
            defaultValue={defaults.excerpt}
            error={errors.excerpt}
          />
          <TextAreaField
            id="description"
            name="description"
            label="Description"
            required
            rows={8}
            minLength={L.description.min}
            maxLength={L.description.max}
            hint="Une ligne vide sépare deux paragraphes."
            defaultValue={defaults.description}
            error={errors.description}
          />
          <TextAreaField
            id="context"
            name="context"
            label="Contexte"
            rows={3}
            maxLength={L.context.max}
            defaultValue={defaults.context}
            error={errors.context}
          />
          <TextAreaField
            id="role"
            name="role"
            label="Rôle et contribution"
            rows={3}
            maxLength={L.role.max}
            defaultValue={defaults.role}
            error={errors.role}
          />
        </fieldset>

        <div className="flex flex-col gap-10">
          <fieldset className="flex flex-col gap-5">
            <legend className="mb-5 text-xs font-medium tracking-[0.2em] text-ink-muted uppercase">
              Présentation
            </legend>
            <label className="flex items-start gap-3 text-sm text-ink">
              <input
                type="checkbox"
                name="featured"
                defaultChecked={defaults.featured}
                className="mt-0.5 size-4 accent-navy"
              />
              <span>
                Mettre en avant
                <span className="block text-ink-muted">Présenté en détail sur l&apos;accueil.</span>
              </span>
            </label>
            <TextField
              id="sortOrder"
              name="sortOrder"
              type="number"
              label="Ordre d'affichage"
              required
              min={L.sortOrder.min}
              max={L.sortOrder.max}
              hint="Les plus petits nombres apparaissent en premier."
              defaultValue={String(defaults.sortOrder)}
              error={errors.sortOrder}
            />
          </fieldset>

          <fieldset className="flex flex-col gap-5">
            <legend className="mb-5 text-xs font-medium tracking-[0.2em] text-ink-muted uppercase">
              Liens
            </legend>
            <TextField
              id="demoUrl"
              name="demoUrl"
              type="url"
              label="Démo en ligne"
              placeholder="https://"
              maxLength={L.url.max}
              defaultValue={defaults.demoUrl}
              error={errors.demoUrl}
            />
            <TextField
              id="repositoryUrl"
              name="repositoryUrl"
              type="url"
              label="Code source"
              placeholder="https://github.com/…"
              maxLength={L.url.max}
              defaultValue={defaults.repositoryUrl}
              error={errors.repositoryUrl}
            />
          </fieldset>

          <CheckboxGroup
            legend="Technologies"
            name="technologyIds"
            options={technologies}
            selected={defaults.technologyIds}
            error={errors.technologyIds}
          />
          <TextField
            id="newTechnologies"
            name="newTechnologies"
            label="Ajouter des technologies"
            hint="Séparées par des virgules, ex. Next.js, Prisma."
            maxLength={L.newTechnologies.max}
            error={errors.newTechnologies}
          />
          <CheckboxGroup
            legend="Catégories"
            name="categoryIds"
            options={categories}
            selected={defaults.categoryIds}
            error={errors.categoryIds}
          />

          <fieldset className="flex flex-col gap-5">
            <legend className="mb-5 text-xs font-medium tracking-[0.2em] text-ink-muted uppercase">
              Image de couverture
            </legend>
            {(shownPreview ?? defaults.cover?.url) && (
              <Image
                src={shownPreview ?? defaults.cover?.url ?? ""}
                alt=""
                width={640}
                height={256}
                unoptimized
                className="aspect-[5/2] w-full border border-ink/10 object-cover object-top"
              />
            )}
            <div className="flex flex-col gap-2">
              <label htmlFor="cover" className="text-sm font-medium text-ink">
                {defaults.cover ? "Remplacer l'image" : "Choisir une image"}
                <span className="font-normal text-ink-muted"> (facultatif)</span>
              </label>
              <input
                ref={coverInputRef}
                id="cover"
                name="cover"
                type="file"
                accept={IMAGE_UPLOAD.accept}
                onChange={onCoverChange}
                aria-invalid={fileError || errors.cover ? true : undefined}
                aria-describedby="cover-hint"
                className="text-sm text-ink file:mr-4 file:border file:border-ink file:bg-transparent file:px-4 file:py-2 file:text-sm file:text-ink hover:file:bg-ink hover:file:text-ivory"
              />
              <p
                id="cover-hint"
                className={
                  fileError || errors.cover
                    ? "text-sm font-medium text-danger"
                    : "text-sm text-ink-muted"
                }
              >
                {fileError ??
                  errors.cover ??
                  `JPEG, PNG ou WebP, ${IMAGE_UPLOAD.maxLabel} maximum. Sans photo de personne.`}
              </p>
            </div>
            <TextField
              id="coverAlt"
              name="coverAlt"
              label="Description de l'image"
              hint="Lue par les lecteurs d'écran. Ex. « Page d'accueil du site … »."
              maxLength={IMAGE_UPLOAD.maxAltLength}
              defaultValue={defaults.cover?.alt ?? ""}
              error={errors.coverAlt}
            />
            {defaults.cover && (
              <label className="flex items-center gap-3 text-sm text-ink">
                <input
                  ref={removeCoverRef}
                  type="checkbox"
                  name="removeCover"
                  className="size-4 accent-navy"
                />
                Retirer l&apos;image actuelle
              </label>
            )}
          </fieldset>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-4 border-t border-ink/15 pt-6">
        <Button type="submit" disabled={pending || Boolean(fileError)}>
          {pending ? "Enregistrement…" : submitLabel}
        </Button>
      </div>
    </form>
  );
}

function CheckboxGroup({
  legend,
  name,
  options,
  selected,
  error,
}: {
  legend: string;
  name: string;
  options: Option[];
  selected: string[];
  error?: string;
}) {
  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="mb-3 text-xs font-medium tracking-[0.2em] text-ink-muted uppercase">
        {legend}
      </legend>
      {options.length === 0 ? (
        <p className="text-sm text-ink-muted">Aucune option pour l&apos;instant.</p>
      ) : (
        <ul className="grid grid-cols-2 gap-x-4 gap-y-2">
          {options.map((option) => (
            <li key={option.id}>
              <label className="flex items-center gap-2 text-sm text-ink">
                <input
                  type="checkbox"
                  name={name}
                  value={option.id}
                  defaultChecked={selected.includes(option.id)}
                  className="size-4 accent-navy"
                />
                {option.name}
              </label>
            </li>
          ))}
        </ul>
      )}
      {error && <p className="text-sm font-medium text-danger">{error}</p>}
    </fieldset>
  );
}
