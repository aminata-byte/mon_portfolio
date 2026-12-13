import "server-only";
import { z } from "zod";

// Les clés Clerk ne sont pas validées ici : le SDK Clerk les vérifie lui-même,
// et l'accès à la base ne doit pas dépendre de l'authentification.
const serverEnvSchema = z
  .object({
    NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
    DATABASE_URL: z
      .string()
      .min(1)
      .refine((value) => /^postgres(ql)?:\/\//.test(value), {
        message: "DATABASE_URL doit être une URL PostgreSQL",
      }),
    // Clé HMAC des empreintes d'IP du formulaire de contact (l'IP brute n'est jamais stockée).
    CONTACT_IP_SECRET: z.string().min(32).optional(),
    // Vercel Blob (ADR-005). Absent en développement : stockage local dans public/uploads/.
    BLOB_READ_WRITE_TOKEN: z.string().min(1).optional(),
  })
  .refine((env) => env.NODE_ENV !== "production" || env.CONTACT_IP_SECRET !== undefined, {
    message: "requise en production",
    path: ["CONTACT_IP_SECRET"],
  });

export type ServerEnv = z.infer<typeof serverEnvSchema>;

let cached: ServerEnv | undefined;

/**
 * Lit et valide les variables serveur au premier appel.
 * Le message d'erreur liste les clés invalides, jamais leurs valeurs.
 */
export function getServerEnv(): ServerEnv {
  if (cached) return cached;
  const parsed = serverEnvSchema.safeParse(process.env);
  if (!parsed.success) {
    const keys = parsed.error.issues.map((issue) => issue.path.join(".")).join(", ");
    throw new Error(`Variables d'environnement serveur invalides : ${keys}`);
  }
  cached = parsed.data;
  return cached;
}
