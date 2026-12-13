import { z } from "zod";
import { CONTACT_LIMITS, type ContactField } from "./limits";

const { name, email, subject, message } = CONTACT_LIMITS;

/** Retire les caractères de contrôle (hors retours à la ligne et tabulations). */
function stripControlChars(value: string): string {
  return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "");
}

const text = z.string().transform(stripControlChars).pipe(z.string().trim());

/**
 * Entrée du formulaire public. Objet strict : toute clé inattendue est un payload anormal.
 * `website` est le champ piège (honeypot) : un humain le laisse vide.
 */
export const contactInputSchema = z.strictObject({
  name: text.pipe(
    z
      .string()
      .min(name.min, `Indiquez votre nom (${name.min} caractères minimum).`)
      .max(name.max, `Le nom ne doit pas dépasser ${name.max} caractères.`),
  ),
  email: text.pipe(
    z
      .string()
      .min(1, "Indiquez votre adresse email.")
      .max(email.max, "Adresse email trop longue.")
      .pipe(z.email("Adresse email invalide.")),
  ),
  subject: text
    .pipe(z.string().max(subject.max, `Le sujet ne doit pas dépasser ${subject.max} caractères.`))
    .optional()
    .transform((value) => (value ? value : undefined)),
  message: text.pipe(
    z
      .string()
      .min(message.min, `Votre message doit contenir au moins ${message.min} caractères.`)
      .max(message.max, `Votre message ne doit pas dépasser ${message.max} caractères.`),
  ),
  website: z.string().max(500).optional(),
});

export type ContactInput = z.infer<typeof contactInputSchema>;

export type ContactParseResult =
  | { kind: "valid"; data: ContactInput }
  | { kind: "spam" }
  | { kind: "invalid-fields"; fieldErrors: Partial<Record<ContactField, string>> }
  | { kind: "malformed" };

const FIELDS: readonly ContactField[] = ["name", "email", "subject", "message"];

function isContactField(value: unknown): value is ContactField {
  return typeof value === "string" && (FIELDS as readonly string[]).includes(value);
}

/**
 * Analyse une entrée inconnue. Distingue erreurs de champ (affichables),
 * payload anormal (clé inconnue, mauvais type) et honeypot rempli.
 */
export function parseContactInput(input: unknown): ContactParseResult {
  const parsed = contactInputSchema.safeParse(input);
  if (!parsed.success) {
    const fieldErrors: Partial<Record<ContactField, string>> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0];
      const typeError = issue.code === "invalid_type" || issue.code === "unrecognized_keys";
      if (!isContactField(key) || typeError) return { kind: "malformed" };
      fieldErrors[key] ??= issue.message;
    }
    return { kind: "invalid-fields", fieldErrors };
  }
  if (parsed.data.website) return { kind: "spam" };
  return { kind: "valid", data: parsed.data };
}
