/** Session du compte admin de test, enregistrée par global.setup.ts (ignorée par Git). */
export const ADMIN_STATE = "tests/e2e/.state/admin.json";

/** Marqueurs des données créées par les tests E2E, nettoyées par db-tasks.ts restore. */
export const E2E = {
  slugPrefix: "e2e-",
  emailDomain: "@e2e.invalid",
  /** externalId du compte admin de test (instance Clerk de développement). */
  adminExternalId: "e2e-admin",
} as const;

/** Adresse IP de documentation (RFC 5737) différente à chaque appel : évite la limite de débit. */
export function testIp(): string {
  const n = Math.floor(Math.random() * 250) + 1;
  return `198.51.100.${n}`;
}
