/**
 * Tableau de bord (CMS-01) : les comptages reflètent la base, sans valeur inventée.
 * Mesure par différence (avant / après insertion) pour ne pas dépendre des données locales.
 */
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const hasDb = Boolean(process.env.DATABASE_URL);
const PREFIX = "test-cms01-";
const DOMAIN = "@test-cms01.invalid";

describe.skipIf(!hasDb)("tableau de bord", async () => {
  const { prisma } = await import("@/lib/db/prisma");
  const { getDashboardCounts, getRecentMessages, getRecentProjects } =
    await import("@/features/dashboard/queries");

  async function cleanup() {
    await prisma.project.deleteMany({ where: { slug: { startsWith: PREFIX } } });
    await prisma.message.deleteMany({ where: { email: { endsWith: DOMAIN } } });
  }

  beforeAll(cleanup);
  afterAll(async () => {
    await cleanup();
    await prisma.$disconnect();
  });

  it("compte projets par statut et messages non lus / non archivés", async () => {
    const before = await getDashboardCounts();

    const base = { excerpt: "x", description: "x" };
    await prisma.project.createMany({
      data: [
        { ...base, title: "P", slug: `${PREFIX}p`, status: "PUBLISHED", publishedAt: new Date() },
        { ...base, title: "D", slug: `${PREFIX}d`, status: "DRAFT" },
        { ...base, title: "A", slug: `${PREFIX}a`, status: "ARCHIVED" },
      ],
    });
    const msg = { name: "Test", body: "Message de test." };
    await prisma.message.createMany({
      data: [
        { ...msg, email: `u${DOMAIN}`, status: "UNREAD" },
        { ...msg, email: `r${DOMAIN}`, status: "READ" },
        { ...msg, email: `x${DOMAIN}`, status: "ARCHIVED" },
      ],
    });

    const after = await getDashboardCounts();
    expect(after.projects.published - before.projects.published).toBe(1);
    expect(after.projects.drafts - before.projects.drafts).toBe(1);
    expect(after.projects.total - before.projects.total).toBe(3);
    expect(after.messages.unread - before.messages.unread).toBe(1);
    expect(after.messages.total - before.messages.total).toBe(2);
  });

  it("liste les projets récents et exclut les messages archivés", async () => {
    const projects = await getRecentProjects(50);
    expect(projects.some((p) => p.slug === `${PREFIX}a`)).toBe(true);

    const messages = await getRecentMessages(50);
    expect(messages.every((m) => m.status !== "ARCHIVED")).toBe(true);
    expect(messages[0]).not.toHaveProperty("email");
    expect(messages[0]).not.toHaveProperty("body");
  });
});
