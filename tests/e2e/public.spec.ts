import { expect, test } from "@playwright/test";
import { E2E, testIp } from "./constants";

// Visiteur anonyme : aucune session.
test.use({ storageState: { cookies: [], origins: [] } });

test("l'accueil présente le Hero, les sections et le CV", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  for (const name of ["Présentation", "Technologies et méthodes", "Réalisations"]) {
    await expect(page.getByRole("heading", { level: 2, name })).toBeVisible();
  }
  await expect(page.getByRole("link", { name: /Télécharger mon CV/ }).first()).toBeVisible();
});

test("un visiteur anonyme est renvoyé vers la connexion", async ({ page }) => {
  for (const path of ["/admin", "/admin/projets", "/admin/messages", "/admin/documents"]) {
    await page.goto(path);
    await expect(page, `accès refusé à ${path}`).toHaveURL(/\/admin\/login/);
  }
});

test("le formulaire de contact envoie un message accentué", async ({ page }) => {
  await page.setExtraHTTPHeaders({ "x-forwarded-for": testIp() });
  await page.goto("/#contact");
  await page.getByLabel("Nom", { exact: true }).fill("Visiteuse E2E");
  await page.getByLabel("Email", { exact: true }).fill(`visiteur-${Date.now()}${E2E.emailDomain}`);
  await page.getByLabel(/^Sujet/).fill("Question sur une alternance — été");
  await page
    .getByLabel("Message", { exact: true })
    .fill("Bonjour Aminata, j'aimerais échanger à propos d'une alternance. Merci !");
  await page.getByRole("button", { name: "Envoyer le message" }).click();
  await expect(page.getByText("Merci, votre message a bien été envoyé.")).toBeVisible();
});

test("l'écran de connexion ne propose que Google", async ({ page }) => {
  await page.goto("/admin/login");
  await expect(page.getByRole("button", { name: /Google/ })).toBeVisible();
  // Garde-fou : l'email est activé sur l'instance de dev pour le compte de test E2E,
  // mais la connexion par email doit rester désactivée.
  await expect(page.locator('input[type="email"], input[name="identifier"]')).toHaveCount(0);
});
