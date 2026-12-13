import { z } from "zod";

/**
 * Analyse des arguments du script `pnpm admin:provision`.
 * Fonction pure, testée unitairement ; aucune dépendance Clerk.
 */

export type ProvisionArgs = { email: string; action: "grant" | "revoke" };

export type ProvisionArgsResult = { ok: true; value: ProvisionArgs } | { ok: false; error: string };

export const PROVISION_USAGE = "Usage : pnpm admin:provision <email> [--revoke]";

const emailSchema = z.email().max(254);

export function parseProvisionArgs(argv: readonly string[]): ProvisionArgsResult {
  const flags = argv.filter((arg) => arg.startsWith("--"));
  const positionals = argv.filter((arg) => !arg.startsWith("--"));

  const unknown = flags.filter((flag) => flag !== "--revoke");
  if (unknown.length > 0) {
    return { ok: false, error: `Option inconnue : ${unknown.join(", ")}. ${PROVISION_USAGE}` };
  }
  const [rawEmail, ...extra] = positionals;
  if (rawEmail === undefined || extra.length > 0) {
    return { ok: false, error: `Un seul email attendu. ${PROVISION_USAGE}` };
  }

  const parsed = emailSchema.safeParse(rawEmail.trim().toLowerCase());
  if (!parsed.success) {
    return { ok: false, error: `Adresse email invalide. ${PROVISION_USAGE}` };
  }

  return {
    ok: true,
    value: { email: parsed.data, action: flags.includes("--revoke") ? "revoke" : "grant" },
  };
}
