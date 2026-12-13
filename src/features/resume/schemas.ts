import { RESUME_UPLOAD } from "./limits";

/** Fichier joint au formulaire, ou null si le champ est vide. */
export function resumeFileFrom(form: FormData): File | null {
  const value = form.get("resume");
  return value instanceof File && value.size > 0 ? value : null;
}

/**
 * Nom d'origine conservé pour l'affichage dans le CMS uniquement (jamais comme clé de stockage) :
 * sans chemin ni caractère de contrôle, extension .pdf obligatoire. null si inacceptable.
 */
export function cleanResumeFilename(raw: string): string | null {
  const base = raw.split(/[\\/]/).pop() ?? "";
  const name = base.replace(/[\u0000-\u001f\u007f]/g, "").trim();
  if (!/\.pdf$/i.test(name) || name.length > RESUME_UPLOAD.maxFilenameLength) return null;
  return name;
}
