/**
 * Génère public/cv/Aminata_DIANE_CV.pdf depuis scripts/cv/cv.html (A4, une page).
 * Usage : pnpm cv:pdf — nécessite le Chromium de Playwright et l'accès à Google Fonts.
 * Après génération, le CV en ligne change au prochain déploiement (fichier statique).
 */
import { chromium } from "@playwright/test";
import { fileURLToPath, pathToFileURL } from "node:url";
import { dirname, resolve } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const source = resolve(here, "cv.html");
const target = resolve(here, "../../public/cv/Aminata_DIANE_CV.pdf");

const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 794, height: 1123 } });
  await page.goto(pathToFileURL(source).href, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  // Le contenu doit s'arrêter avant le bandeau de pied de page : sinon il déborde sur une 2e page.
  const spareMm = await page.evaluate(() => {
    const main = document.querySelector("main").getBoundingClientRect();
    const footer = document.querySelector("footer").getBoundingClientRect();
    return ((footer.top - main.bottom) * 25.4) / 96;
  });
  if (spareMm < 0) {
    throw new Error(
      `Le CV dépasse d'une page A4 de ${(-spareMm).toFixed(1)} mm : réduire le contenu.`,
    );
  }
  await page.pdf({ path: target, format: "A4", printBackground: true, preferCSSPageSize: true });
  console.log(`CV généré : ${target} (marge restante : ${spareMm.toFixed(1)} mm)`);
} finally {
  await browser.close();
}
