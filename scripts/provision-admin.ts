/**
 * Attribue (ou retire avec --revoke) le rôle ADMIN à un utilisateur Clerk EXISTANT.
 * Seul moyen prévu de créer un administrateur (ADR-009) : jamais via un endpoint public.
 *
 *   pnpm admin:provision <email>
 *   pnpm admin:provision <email> --revoke
 *
 * Prérequis : CLERK_SECRET_KEY dans l'environnement ou dans .env.
 * L'utilisateur doit déjà exister (inscription restreinte : créer le compte
 * depuis le Dashboard Clerk ou par invitation, puis lancer ce script).
 * Ne journalise jamais de secret.
 */
import { existsSync } from "node:fs";
import { createClerkClient } from "@clerk/nextjs/server";
import { parseProvisionArgs } from "../src/lib/auth/provision-args";

async function main(): Promise<number> {
  const args = parseProvisionArgs(process.argv.slice(2));
  if (!args.ok) {
    console.error(args.error);
    return 2;
  }

  if (existsSync(".env")) process.loadEnvFile(".env");
  const secretKey = process.env.CLERK_SECRET_KEY;
  if (!secretKey) {
    console.error("CLERK_SECRET_KEY manquante (environnement ou .env).");
    return 1;
  }

  const clerk = createClerkClient({ secretKey });
  const { email, action } = args.value;

  const { data: users } = await clerk.users.getUserList({ emailAddress: [email], limit: 2 });
  const [user, ...others] = users;
  if (user === undefined) {
    console.error(
      `Aucun utilisateur Clerk avec l'email ${email}. Créez d'abord le compte (Dashboard Clerk ou invitation).`,
    );
    return 1;
  }
  if (others.length > 0) {
    console.error(`Plusieurs utilisateurs correspondent à ${email} : opération annulée.`);
    return 1;
  }

  // updateUserMetadata fusionne : les autres clés sont conservées, null supprime la clé.
  await clerk.users.updateUserMetadata(user.id, {
    publicMetadata: { role: action === "grant" ? "ADMIN" : null },
  });

  console.log(
    action === "grant"
      ? `Rôle ADMIN attribué à ${email} (${user.id}).`
      : `Rôle ADMIN retiré de ${email} (${user.id}).`,
  );
  return 0;
}

main()
  .then((code) => {
    process.exitCode = code;
  })
  .catch((error: unknown) => {
    // Message seul : pas d'objet complet susceptible de contenir des en-têtes.
    const message = error instanceof Error ? error.message : "Erreur inconnue";
    console.error(`Échec du provisioning : ${message}`);
    process.exitCode = 1;
  });
