/** Limites du CV téléversé (partagées client / serveur, sans import lourd). */
export const RESUME_UPLOAD = {
  // Vercel refuse les corps de requête au-delà de 4,5 Mo.
  maxBytes: 4 * 1024 * 1024,
  maxLabel: "4 Mo",
  accept: "application/pdf,.pdf",
  maxFilenameLength: 200,
} as const;

/** Nom proposé au visiteur au téléchargement, quel que soit le nom du fichier envoyé. */
export const RESUME_DOWNLOAD_NAME = "Aminata_DIANE_CV.pdf";

export type ResumeFormState =
  | { status: "idle" }
  | { status: "success"; message: string }
  | { status: "error"; message: string };
