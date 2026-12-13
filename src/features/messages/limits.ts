/**
 * Limites du formulaire de contact, partagées par le client (attributs HTML)
 * et le serveur (schéma zod). Aucun import lourd : ce fichier part dans le bundle client.
 */
export const CONTACT_LIMITS = {
  name: { min: 2, max: 100 },
  email: { max: 254 },
  subject: { max: 150 },
  message: { min: 10, max: 5000 },
} as const;

/** Taille maximale du corps JSON accepté par la route (octets). */
export const CONTACT_MAX_BODY_BYTES = 16 * 1024;

/** Limitation de débit : messages acceptés par empreinte d'IP sur la fenêtre. */
export const CONTACT_RATE_LIMIT = { max: 5, windowMs: 60 * 60 * 1000 } as const;

export type ContactField = "name" | "email" | "subject" | "message";

/** Contrat de réponse de `POST /api/contact`. */
export type ContactResponse =
  | { ok: true }
  | {
      ok: false;
      error: "validation" | "rate_limited" | "invalid_request" | "server";
      fieldErrors?: Partial<Record<ContactField, string>>;
    };
