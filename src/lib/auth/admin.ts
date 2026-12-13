import "server-only";
import { auth, currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";

/**
 * Contrat partagé front/back (ne pas changer les signatures exportées sans accord).
 * Le rôle ADMIN est stocké dans les publicMetadata Clerk : { role: "ADMIN" }.
 * Seul le script de provisioning l'attribue.
 */

export type AdminIdentity = { userId: string; email: string | null };

export type AdminStatus =
  { state: "signed-out" } | { state: "forbidden" } | ({ state: "admin" } & AdminIdentity);

export class AdminAccessError extends Error {
  constructor() {
    super("Accès administrateur refusé.");
    this.name = "AdminAccessError";
  }
}

export function isAdminMetadata(metadata: unknown): boolean {
  return (
    typeof metadata === "object" &&
    metadata !== null &&
    "role" in metadata &&
    (metadata as { role: unknown }).role === "ADMIN"
  );
}

/** Lecture de l'état d'accès, pour les layouts et pages du CMS. */
export async function getAdminStatus(): Promise<AdminStatus> {
  const { userId } = await auth();
  if (!userId) return { state: "signed-out" };
  const user = await currentUser();
  if (!user || !isAdminMetadata(user.publicMetadata)) return { state: "forbidden" };
  return {
    state: "admin",
    userId,
    email: user.primaryEmailAddress?.emailAddress ?? null,
  };
}

/**
 * Garde pour chaque Server Action et page protégée.
 * Non connecté : redirection vers /admin/login. Connecté sans rôle : AdminAccessError.
 */
export async function requireAdmin(): Promise<AdminIdentity> {
  const status = await getAdminStatus();
  if (status.state === "signed-out") redirect("/admin/login");
  if (status.state === "forbidden") throw new AdminAccessError();
  return { userId: status.userId, email: status.email };
}
