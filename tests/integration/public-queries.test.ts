/**
 * Règle de publication (docs/product/01-vision-et-perimetre.md §6) :
 * un contenu non publié n'est jamais renvoyé par les lectures publiques.
 * Nécessite une base PostgreSQL migrée (DATABASE_URL). Ignoré sinon.
 */
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const hasDb = Boolean(process.env.DATABASE_URL);
const PREFIX = "test-pub02-";

describe.skipIf(!hasDb)("lectures publiques", async () => {
  const { prisma } = await import("@/lib/db/prisma");
  const { getPublishedProjects, getPublishedProjectBySlug, getPublishedProjectSlugs } =
    await import("@/features/projects/queries");
  const { getVisibleSkillGroups } = await import("@/features/skills/queries");
  const { getPublishedExperiences } = await import("@/features/experiences/queries");
  const { getPublishedEducation } = await import("@/features/education/queries");

  async function cleanup() {
    await prisma.project.deleteMany({ where: { slug: { startsWith: PREFIX } } });
    await prisma.skill.deleteMany({ where: { name: { startsWith: PREFIX } } });
    await prisma.skillGroup.deleteMany({ where: { name: { startsWith: PREFIX } } });
    await prisma.experience.deleteMany({ where: { organization: { startsWith: PREFIX } } });
    await prisma.education.deleteMany({ where: { institution: { startsWith: PREFIX } } });
  }

  beforeAll(async () => {
    await cleanup();
    const base = { excerpt: "x", description: "x" };
    await prisma.project.createMany({
      data: [
        {
          ...base,
          title: "Publié",
          slug: `${PREFIX}publie`,
          status: "PUBLISHED",
          publishedAt: new Date(),
        },
        { ...base, title: "Brouillon", slug: `${PREFIX}brouillon`, status: "DRAFT" },
        { ...base, title: "Archivé", slug: `${PREFIX}archive`, status: "ARCHIVED" },
      ],
    });
    const visible = await prisma.skillGroup.create({
      data: { name: `${PREFIX}visible`, isVisible: true },
    });
    const hidden = await prisma.skillGroup.create({
      data: { name: `${PREFIX}masque`, isVisible: false },
    });
    const emptyVisible = await prisma.skillGroup.create({
      data: { name: `${PREFIX}vide`, isVisible: true },
    });
    await prisma.skill.createMany({
      data: [
        { name: `${PREFIX}ok`, groupId: visible.id },
        { name: `${PREFIX}cachee`, groupId: visible.id, isVisible: false },
        { name: `${PREFIX}groupe-masque`, groupId: hidden.id },
        { name: `${PREFIX}seule-cachee`, groupId: emptyVisible.id, isVisible: false },
      ],
    });
    const period = { startDate: new Date("2020-01-01"), description: "x" };
    await prisma.experience.createMany({
      data: [
        { ...period, organization: `${PREFIX}publiee`, role: "r", isPublished: true },
        { ...period, organization: `${PREFIX}privee`, role: "r", isPublished: false },
      ],
    });
    await prisma.education.createMany({
      data: [
        {
          startDate: period.startDate,
          institution: `${PREFIX}publiee`,
          degree: "d",
          isPublished: true,
        },
        {
          startDate: period.startDate,
          institution: `${PREFIX}privee`,
          degree: "d",
          isPublished: false,
        },
      ],
    });
  });

  afterAll(async () => {
    await cleanup();
    await prisma.$disconnect();
  });

  it("ne renvoie que les projets publiés", async () => {
    const slugs = (await getPublishedProjects())
      .map((p) => p.slug)
      .filter((s) => s.startsWith(PREFIX));
    expect(slugs).toEqual([`${PREFIX}publie`]);
  });

  it("ne donne le détail et le sitemap que des projets publiés", async () => {
    expect((await getPublishedProjectBySlug(`${PREFIX}publie`))?.title).toBe("Publié");
    expect(await getPublishedProjectBySlug(`${PREFIX}brouillon`)).toBeNull();
    expect(await getPublishedProjectBySlug(`${PREFIX}archive`)).toBeNull();
    expect(await getPublishedProjectBySlug(`${PREFIX}inexistant`)).toBeNull();
    const slugs = (await getPublishedProjectSlugs())
      .map((p) => p.slug)
      .filter((s) => s.startsWith(PREFIX));
    expect(slugs).toEqual([`${PREFIX}publie`]);
  });

  it("ne renvoie que les compétences visibles de groupes visibles non vides", async () => {
    const groups = (await getVisibleSkillGroups()).filter((g) => g.name.startsWith(PREFIX));
    expect(groups.map((g) => g.name)).toEqual([`${PREFIX}visible`]);
    expect(groups[0]?.skills).toEqual([`${PREFIX}ok`]);
  });

  it("ne renvoie que les expériences et formations publiées", async () => {
    const orgs = (await getPublishedExperiences())
      .map((e) => e.organization)
      .filter((o) => o.startsWith(PREFIX));
    const schools = (await getPublishedEducation())
      .map((e) => e.institution)
      .filter((i) => i.startsWith(PREFIX));
    expect(orgs).toEqual([`${PREFIX}publiee`]);
    expect(schools).toEqual([`${PREFIX}publiee`]);
  });
});
