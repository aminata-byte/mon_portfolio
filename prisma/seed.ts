/**
 * Seed LOCAL de démonstration.
 * Toutes les données sont fictives et préfixées « [DÉMO] ».
 * Ne contient aucune information réelle sur Aminata DIANE.
 * Refuse de s'exécuter en production.
 */
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const DEMO = "[DÉMO]";

function assertNotProduction(): void {
  if (process.env.NODE_ENV === "production" || process.env.VERCEL_ENV === "production") {
    throw new Error("Seed de démonstration interdit en production.");
  }
}

async function main(): Promise<void> {
  assertNotProduction();
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("DATABASE_URL manquante.");

  const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });
  try {
    await prisma.siteSettings.upsert({
      where: { id: "site" },
      update: {},
      create: {
        id: "site",
        displayName: `${DEMO} Nom affiché`,
        tagline: `${DEMO} Accroche de démonstration`,
        shortBio: `${DEMO} Biographie fictive à remplacer par le contenu validé.`,
        seoTitle: `${DEMO} Portfolio`,
        seoDescription: `${DEMO} Description SEO fictive.`,
      },
    });

    const category = await prisma.category.upsert({
      where: { slug: "demo-web" },
      update: {},
      create: { name: `${DEMO} Web`, slug: "demo-web", sortOrder: 0 },
    });

    const technology = await prisma.technology.upsert({
      where: { slug: "demo-techno" },
      update: {},
      create: { name: `${DEMO} Techno`, slug: "demo-techno", sortOrder: 0 },
    });

    await prisma.project.upsert({
      where: { slug: "demo-projet-brouillon" },
      update: {},
      create: {
        title: `${DEMO} Projet brouillon`,
        slug: "demo-projet-brouillon",
        excerpt: `${DEMO} Résumé fictif.`,
        description: `${DEMO} Description fictive, non publiée.`,
        status: "DRAFT",
        categories: { create: { categoryId: category.id } },
        technologies: { create: { technologyId: technology.id } },
      },
    });

    console.info("Seed de démonstration appliqué.");
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
