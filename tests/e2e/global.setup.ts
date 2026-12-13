import { createClerkClient } from "@clerk/nextjs/server";
import { clerk, clerkSetup } from "@clerk/testing/playwright";
import { expect, test as setup } from "@playwright/test";
import { ADMIN_STATE, E2E } from "./constants";
import { runDbTask } from "./run-db-task";

setup.describe.configure({ mode: "serial" });

setup("sauvegarde de la base locale", () => {
  runDbTask("snapshot");
});

setup("connexion du compte admin de test", async ({ page }) => {
  await clerkSetup();
  const secretKey = process.env.CLERK_SECRET_KEY ?? "";
  // Garde-fou : jamais avec une instance de production.
  expect(secretKey.startsWith("sk_test_"), "clé Clerk de développement attendue").toBe(true);

  const backend = createClerkClient({ secretKey });
  const { data } = await backend.users.getUserList({ externalId: [E2E.adminExternalId], limit: 1 });
  const user = data[0];
  if (!user) {
    throw new Error(
      `Compte de test absent (externalId ${E2E.adminExternalId}) : voir tests/e2e/README.md.`,
    );
  }
  const { token } = await backend.signInTokens.createSignInToken({
    userId: user.id,
    expiresInSeconds: 300,
  });

  // Clerk n'est chargé que sous /admin : la page de connexion sert de point d'entrée.
  await page.goto("/admin/login");
  await clerk.signIn({ page, signInParams: { strategy: "ticket", ticket: token } });
  await page.goto("/admin");
  await expect(page.getByRole("heading", { level: 1, name: "Vue d'ensemble" })).toBeVisible();
  await page.context().storageState({ path: ADMIN_STATE });
});
