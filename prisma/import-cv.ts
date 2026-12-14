/**
 * Import des données du CV (prisma/data/cv.ts) — idempotent, relançable.
 * Ajoute uniquement ce qui manque : projets, compétences, expériences et formations déjà en base
 * et paramètres du site sont gérés dans le CMS et ne sont jamais écrasés.
 * Rien n'est publié : projets en DRAFT, expériences / formations / groupes de compétences masqués.
 * Supprime aussi les données de démonstration « [DÉMO] » du seed local.
 * Exception : le CV PDF du dépôt (public/cv/) devient le CV publié s'il n'existe encore aucun CV
 * (publication validée le 2026-12-13) ; un CV remplacé dans le CMS n'est jamais écrasé.
 *
 * Usage : pnpm db:import-cv
 */
import { existsSync, statSync } from "node:fs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient, type Prisma } from "../src/generated/prisma/client";
import {
  categories,
  education,
  experiences,
  projects,
  siteSettings,
  skillGroups,
  technologies,
} from "./data/cv";

const DEMO_PREFIX = "[DÉMO]";
const RESUME_FILE = "Aminata_DIANE_CV.pdf";

function idOf(ids: Map<string, string>, slug: string): string {
  const id = ids.get(slug);
  if (!id) throw new Error(`Référence inconnue dans prisma/data/cv.ts : ${slug}`);
  return id;
}

async function removeDemoData(prisma: Prisma.TransactionClient): Promise<void> {
  const demo = { startsWith: DEMO_PREFIX };
  await prisma.project.deleteMany({ where: { title: demo } });
  await prisma.category.deleteMany({ where: { name: demo } });
  await prisma.technology.deleteMany({ where: { name: demo } });
}

async function main(): Promise<void> {
  if (existsSync(".env")) process.loadEnvFile(".env");
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("DATABASE_URL manquante.");

  const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });
  try {
    await prisma.$transaction(async (tx) => {
      await removeDemoData(tx);

      // Paramètres déjà présents : gérés dans le CMS (CMS-05), jamais écrasés.
      await tx.siteSettings.upsert({
        where: { id: "site" },
        update: {},
        create: { id: "site", ...siteSettings },
      });

      const techIds = new Map<string, string>();
      for (const [index, tech] of technologies.entries()) {
        const row = await tx.technology.upsert({
          where: { slug: tech.slug },
          update: { name: tech.name, sortOrder: index },
          create: { name: tech.name, slug: tech.slug, sortOrder: index },
        });
        techIds.set(tech.slug, row.id);
      }

      const categoryIds = new Map<string, string>();
      for (const [index, category] of categories.entries()) {
        const row = await tx.category.upsert({
          where: { slug: category.slug },
          update: { name: category.name, sortOrder: index },
          create: { name: category.name, slug: category.slug, sortOrder: index },
        });
        categoryIds.set(category.slug, row.id);
      }

      if ((await tx.resume.count()) === 0) {
        const path = `public/cv/${RESUME_FILE}`;
        if (!existsSync(path)) throw new Error(`CV absent : ${path}`);
        const media = await tx.media.upsert({
          where: { storageKey: `static/cv/${RESUME_FILE}` },
          update: {},
          create: {
            storageKey: `static/cv/${RESUME_FILE}`,
            url: `/cv/${RESUME_FILE}`,
            mimeType: "application/pdf",
            sizeBytes: statSync(path).size,
          },
        });
        await tx.resume.create({
          data: { mediaId: media.id, originalFilename: RESUME_FILE, isActive: true },
        });
      }

      for (const [index, project] of projects.entries()) {
        // Projet déjà présent : géré dans le CMS (CMS-02), jamais écrasé par un ré-import.
        if (await tx.project.findUnique({ where: { slug: project.slug }, select: { id: true } })) {
          continue;
        }
        let coverImageId: string | null = null;
        if (project.cover) {
          const { file, alt, width, height } = project.cover;
          const path = `public/projets/${file}`;
          if (!existsSync(path)) throw new Error(`Image de couverture absente : ${path}`);
          const media = {
            url: `/projets/${file}`,
            mimeType: "image/jpeg",
            sizeBytes: statSync(path).size,
            width,
            height,
            altText: alt,
          };
          const row = await tx.media.upsert({
            where: { storageKey: `static/projets/${file}` },
            update: media,
            create: { ...media, storageKey: `static/projets/${file}` },
          });
          coverImageId = row.id;
        }
        const data = {
          title: project.title,
          excerpt: project.excerpt,
          description: project.description,
          role: project.role ?? null,
          context: project.context ?? null,
          demoUrl: project.demoUrl ?? null,
          featured: project.featured ?? false,
          coverImageId,
          sortOrder: index,
        };
        const row = await tx.project.create({
          data: { ...data, slug: project.slug, status: "DRAFT" },
        });
        await tx.projectTechnology.createMany({
          data: project.technologies.map((slug) => ({
            projectId: row.id,
            technologyId: idOf(techIds, slug),
          })),
        });
        await tx.projectCategory.createMany({
          data: project.categories.map((slug) => ({
            projectId: row.id,
            categoryId: idOf(categoryIds, slug),
          })),
        });
      }

      for (const [groupIndex, group] of skillGroups.entries()) {
        // Catégorie déjà présente : gérée dans le CMS (CMS-03), jamais écrasée par un ré-import.
        if (await tx.skillGroup.findFirst({ where: { name: group.name } })) continue;
        const groupRow = await tx.skillGroup.create({
          data: { name: group.name, sortOrder: groupIndex, isVisible: false },
        });
        await tx.skill.createMany({
          data: group.skills.map((skill, index) => ({
            name: skill.name,
            groupId: groupRow.id,
            technologyId: skill.tech ? idOf(techIds, skill.tech) : null,
            sortOrder: index,
          })),
        });
      }

      for (const [index, item] of experiences.entries()) {
        const data = {
          organization: item.organization,
          role: item.role,
          location: item.location,
          description: item.description,
          startDate: new Date(item.startDate),
          endDate: new Date(item.endDate),
          isCurrent: false,
          sortOrder: index,
        };
        const existing = await tx.experience.findFirst({
          where: { organization: item.organization, role: item.role },
        });
        // Expérience déjà présente : gérée dans le CMS (CMS-04), jamais écrasée.
        if (!existing) await tx.experience.create({ data: { ...data, isPublished: false } });
      }

      for (const [index, item] of education.entries()) {
        const data = {
          kind: item.kind,
          institution: item.institution,
          degree: item.degree,
          field: item.field,
          description: item.description,
          startDate: item.startDate ? new Date(item.startDate) : null,
          endDate: item.endDate ? new Date(item.endDate) : null,
          isCurrent: false,
          sortOrder: index,
        };
        const existing = await tx.education.findFirst({
          where: { institution: item.institution, degree: item.degree },
        });
        // Formation déjà présente : gérée dans le CMS (CMS-04), jamais écrasée.
        if (!existing) await tx.education.create({ data: { ...data, isPublished: false } });
      }
    });

    const counts = {
      projets: await prisma.project.count(),
      technologies: await prisma.technology.count(),
      categories: await prisma.category.count(),
      groupesCompetences: await prisma.skillGroup.count(),
      competences: await prisma.skill.count(),
      experiences: await prisma.experience.count(),
      formations: await prisma.education.count(),
      projetsPublies: await prisma.project.count({ where: { status: "PUBLISHED" } }),
    };
    console.info("Import du CV terminé :", counts);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
