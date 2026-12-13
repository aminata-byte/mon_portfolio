import { expect, test, type Browser, type Page } from "@playwright/test";
import { E2E, testIp } from "./constants";

// Session admin (storageState du projet « e2e ») ; les vérifications publiques passent
// par un contexte anonyme séparé.
async function anonymousPage(browser: Browser) {
  const context = await browser.newContext({ storageState: { cookies: [], origins: [] } });
  return { page: await context.newPage(), close: () => context.close() };
}

/**
 * Ouvre une page du CMS et attend qu'elle soit interactive : le bouton de compte Clerk
 * n'est rendu qu'après l'hydratation (src/components/admin/user-menu.tsx). Sans cette attente,
 * une saisie faite avant l'hydratation peut ne pas être prise en compte.
 */
async function openAdmin(page: Page, path: string) {
  await page.goto(path);
  await expect(page.locator('[data-clerk-component="UserButton"]')).toBeAttached();
}

/**
 * Page introuvable : avec Cache Components, le 404 d'une page dynamique est rendu en streaming
 * (code HTTP 200, documenté par Next.js, ADR-011) ; on vérifie donc le contenu et le noindex.
 */
async function expectNotFound(page: Page, path: string) {
  await page.goto(path);
  await expect(
    page.getByRole("heading", { level: 1, name: "Cette page est introuvable." }),
  ).toBeVisible();
  await expect(page.locator('meta[name="robots"][content*="noindex"]').first()).toBeAttached();
}

test("le tableau de bord s'affiche pour l'admin", async ({ page }) => {
  await openAdmin(page, "/admin");
  await expect(page.getByRole("heading", { level: 1, name: "Vue d'ensemble" })).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Sections du CMS" })).toBeVisible();
});

test("un projet est créé en brouillon, publié, visible, puis supprimé", async ({
  page,
  browser,
}) => {
  const stamp = Date.now();
  const title = `Projet E2E ${stamp}`;
  const slug = `${E2E.slugPrefix}${stamp}`;
  const visitor = await anonymousPage(browser);

  await openAdmin(page, "/admin/projets/nouveau");
  await page.getByLabel("Titre", { exact: true }).fill(title);
  await page.getByLabel("Adresse de la page").fill(slug);
  await page
    .getByLabel("Résumé", { exact: true })
    .fill("Projet créé par les tests de bout en bout.");
  await page
    .getByLabel("Description", { exact: true })
    .fill("Description du projet de test, supprimé à la fin du parcours.");
  await page.getByRole("button", { name: "Créer le brouillon" }).click();
  await expect(page.getByText("Brouillon créé.")).toBeVisible();

  // Brouillon : invisible sur le site.
  await expectNotFound(visitor.page, `/projets/${slug}`);

  await page.getByRole("button", { name: "Publier", exact: true }).click();
  await expect(page.getByText("Projet publié : il est visible sur le site.")).toBeVisible();
  await visitor.page.goto(`/projets/${slug}`);
  await expect(visitor.page.getByRole("heading", { level: 1, name: title })).toBeVisible();

  await page.getByLabel(`Je confirme la suppression définitive de « ${title} »`).check();
  await page.getByRole("button", { name: "Supprimer définitivement" }).click();
  await expect(page).toHaveURL(/\/admin\/projets(\?|$)/);
  await expectNotFound(visitor.page, `/projets/${slug}`);
  await visitor.close();
});

test("un message reçu se lit avec ses accents puis se supprime", async ({ page, request }) => {
  const subject = `Message E2E ${Date.now()} — à lire`;
  const body = "Bonjour, voici un message accentué : é è ê à ç î ï ô ù.";
  const response = await request.post("/api/contact", {
    headers: { "x-forwarded-for": testIp() },
    data: {
      name: "Expéditrice E2E",
      email: `expediteur${E2E.emailDomain}`,
      subject,
      message: body,
      website: "",
    },
  });
  expect(response.status()).toBe(200);

  await openAdmin(page, "/admin/messages");
  await page.getByRole("link", { name: new RegExp(subject) }).click();
  await expect(page.getByText(body)).toBeVisible();
  await page.getByLabel("Je confirme la suppression définitive de ce message").check();
  await page.getByRole("button", { name: "Supprimer définitivement" }).click();
  await expect(page).toHaveURL(/\/admin\/messages(\?|$)/);
  await expect(page.getByRole("link", { name: new RegExp(subject) })).toHaveCount(0);
});

test("le CV est remplacé et le site propose le nouveau fichier", async ({ page, browser }) => {
  const pdf = Buffer.from("%PDF-1.4\n% CV de test E2E\n%%EOF\n");
  await openAdmin(page, "/admin/documents");
  await page.getByLabel(/^(Nouveau CV|Fichier du CV)/).setInputFiles({
    name: "CV test E2E.pdf",
    mimeType: "application/pdf",
    buffer: pdf,
  });
  await page.getByRole("button", { name: /^(Remplacer|Publier) le CV$/ }).click();
  await expect(page.getByText("CV remplacé : la nouvelle version est en ligne.")).toBeVisible();
  await expect(page.getByText("CV test E2E.pdf")).toBeVisible();

  // Un faux PDF est refusé.
  await page.getByLabel(/^Nouveau CV/).setInputFiles({
    name: "faux.pdf",
    mimeType: "application/pdf",
    buffer: Buffer.from("<html></html>"),
  });
  await page.getByRole("button", { name: "Remplacer le CV" }).click();
  await expect(page.getByText("Ce fichier n'est pas un PDF valide.")).toBeVisible();

  const visitor = await anonymousPage(browser);
  await visitor.page.goto("/");
  const link = visitor.page.getByRole("link", { name: /Télécharger mon CV/ }).first();
  await expect(link).toHaveAttribute("href", /\/uploads\/cv\/[0-9a-f-]+\.pdf$/);
  await expect(link).toContainText(`(PDF, ${pdf.byteLength} o)`);
  await visitor.close();
});
