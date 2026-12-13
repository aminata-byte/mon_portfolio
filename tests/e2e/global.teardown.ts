import { existsSync, readFileSync } from "node:fs";
import { expect, test as teardown } from "@playwright/test";
import { ADMIN_STATE } from "./constants";
import { runDbTask } from "./run-db-task";

const SNAPSHOT = "tests/e2e/.state/resume.json";

teardown("remise en état de la base locale", async ({ browser }) => {
  runDbTask("restore");

  // Le site public garde le CV en cache : retirer puis republier le CV restauré
  // passe par l'action du CMS, qui invalide ce cache. Impossible sans session admin.
  const hadResume =
    existsSync(SNAPSHOT) &&
    (JSON.parse(readFileSync(SNAPSHOT, "utf8")) as { resumes: unknown[] }).resumes.length > 0;
  if (!hadResume || !existsSync(ADMIN_STATE)) return;

  const context = await browser.newContext({ storageState: ADMIN_STATE });
  const page = await context.newPage();
  await page.goto("/admin/documents");
  // Page interactive (bouton de compte rendu après l'hydratation).
  await expect(page.locator('[data-clerk-component="UserButton"]')).toBeAttached();
  const remove = page.getByRole("button", { name: "Retirer du site" });
  const publish = page.getByRole("button", { name: "Publier sur le site" });
  // Attendre la page : isVisible() ne patiente pas.
  await expect(remove.or(publish)).toBeVisible();
  if (await remove.isVisible()) {
    await remove.click();
    await expect(page.getByText("CV retiré du site")).toBeVisible();
    await publish.click();
    await expect(page.getByText("CV publié :")).toBeVisible();
  } else {
    await publish.click();
    await expect(page.getByText("CV publié :")).toBeVisible();
    await remove.click();
    await expect(page.getByText("CV retiré du site")).toBeVisible();
  }
  await context.close();
});
