/**
 * CMS-02 : cycle de vie d'un projet (création, couverture, publication, suppression)
 * contre la base locale et le stockage local (public/uploads/). Tout est nettoyé.
 */
import { existsSync } from "node:fs";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const hasDb = Boolean(process.env.DATABASE_URL);
const PREFIX = "test-cms02-";

function pngFile(name: string, width = 40, height = 20): File {
  const bytes = new Uint8Array(33);
  bytes.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 13, 0x49, 0x48, 0x44, 0x52]);
  const view = new DataView(bytes.buffer);
  view.setUint32(16, width);
  view.setUint32(20, height);
  return new File([bytes], name, { type: "image/png" });
}

function localPath(url: string): string {
  return path.join(process.cwd(), "public", ...url.split("/").filter(Boolean));
}

describe.skipIf(!hasDb)("projets (CMS)", async () => {
  const { prisma } = await import("@/lib/db/prisma");
  const service = await import("@/features/projects/admin/service");
  const { parseProjectForm } = await import("@/features/projects/admin/schemas");
  const { UploadError } = await import("@/features/media/service");

  function input(overrides: Record<string, string> = {}) {
    const form = new FormData();
    const values = {
      title: "Projet de test CMS",
      slug: `${PREFIX}projet`,
      excerpt: "Résumé de test assez long.",
      description: "Description de test assez longue.",
      sortOrder: "5",
      newTechnologies: `${PREFIX}tech`,
      ...overrides,
    };
    for (const [key, value] of Object.entries(values)) form.append(key, value);
    const parsed = parseProjectForm(form);
    if (!parsed.success) throw new Error(JSON.stringify(parsed.fieldErrors));
    return parsed.data;
  }

  async function cleanup() {
    const projects = await prisma.project.findMany({
      where: { slug: { startsWith: PREFIX } },
      select: { id: true },
    });
    for (const project of projects) await service.deleteProject(project.id);
    await prisma.technology.deleteMany({ where: { slug: { startsWith: PREFIX } } });
  }

  beforeAll(cleanup);
  afterAll(async () => {
    await cleanup();
    await prisma.$disconnect();
  });

  it("crée un brouillon avec couverture, technologie nouvelle et fichier stocké", async () => {
    const { id, slug } = await service.createProject(input(), pngFile("couverture.png"));
    expect(slug).toBe(`${PREFIX}projet`);

    const project = await prisma.project.findUniqueOrThrow({
      where: { id },
      include: { coverImage: true, technologies: { include: { technology: true } } },
    });
    expect(project.status).toBe("DRAFT");
    expect(project.publishedAt).toBeNull();
    expect(project.coverImage?.mimeType).toBe("image/png");
    expect(project.coverImage?.width).toBe(40);
    // Nom de fichier généré par le serveur, jamais celui envoyé.
    expect(project.coverImage?.url).not.toContain("couverture");
    expect(existsSync(localPath(project.coverImage?.url ?? ""))).toBe(true);
    expect(project.technologies.map((link) => link.technology.slug)).toEqual([`${PREFIX}tech`]);
  });

  it("refuse une adresse déjà prise et un fichier qui n'est pas une image", async () => {
    await expect(service.createProject(input(), null)).rejects.toBeInstanceOf(
      service.ProjectSlugTakenError,
    );
    const fake = new File([new TextEncoder().encode("<?php echo 1; ?>")], "image.png", {
      type: "image/png",
    });
    await expect(
      service.createProject(input({ slug: `${PREFIX}autre` }), fake),
    ).rejects.toBeInstanceOf(UploadError);
    expect(await prisma.project.count({ where: { slug: `${PREFIX}autre` } })).toBe(0);
  });

  it("remplace la couverture et supprime l'ancien fichier", async () => {
    const before = await prisma.project.findUniqueOrThrow({
      where: { slug: `${PREFIX}projet` },
      include: { coverImage: true },
    });
    const oldUrl = before.coverImage?.url ?? "";

    const result = await service.updateProject(
      before.id,
      input({ slug: `${PREFIX}renomme`, coverAlt: "Nouvelle image" }),
      pngFile("nouvelle.png", 80, 40),
    );
    expect(result).toEqual({ slug: `${PREFIX}renomme`, previousSlug: `${PREFIX}projet` });

    const after = await prisma.project.findUniqueOrThrow({
      where: { id: before.id },
      include: { coverImage: true },
    });
    expect(after.coverImage?.width).toBe(80);
    expect(after.coverImage?.altText).toBe("Nouvelle image");
    expect(existsSync(localPath(oldUrl))).toBe(false);
    expect(await prisma.media.count({ where: { url: oldUrl } })).toBe(0);
  });

  it("retire la couverture même si un fichier est encore sélectionné", async () => {
    const before = await prisma.project.findUniqueOrThrow({
      where: { slug: `${PREFIX}renomme` },
      include: { coverImage: true },
    });
    const oldUrl = before.coverImage?.url ?? "";
    const mediaBefore = await prisma.media.count();

    const form = new FormData();
    for (const [key, value] of Object.entries({
      title: "Projet de test CMS",
      slug: `${PREFIX}renomme`,
      excerpt: "Résumé de test assez long.",
      description: "Description de test assez longue.",
      sortOrder: "5",
      removeCover: "on",
    }))
      form.append(key, value);
    const parsed = parseProjectForm(form);
    if (!parsed.success) throw new Error(JSON.stringify(parsed.fieldErrors));

    await service.updateProject(before.id, parsed.data, pngFile("encore-la.png"));

    const after = await prisma.project.findUniqueOrThrow({ where: { id: before.id } });
    expect(after.coverImageId).toBeNull();
    expect(existsSync(localPath(oldUrl))).toBe(false);
    // Aucun nouveau fichier enregistré.
    expect(await prisma.media.count()).toBe(mediaBefore - 1);

    // Remet une couverture pour le test suivant.
    await service.updateProject(
      before.id,
      input({ slug: `${PREFIX}renomme` }),
      pngFile("retour.png"),
    );
  });

  it("publie (publishedAt fixé une fois), dépublie, puis supprime avec son fichier", async () => {
    const { id } = await prisma.project.findUniqueOrThrow({
      where: { slug: `${PREFIX}renomme` },
      select: { id: true },
    });
    await service.setProjectStatus(id, "PUBLISHED");
    const published = await prisma.project.findUniqueOrThrow({ where: { id } });
    expect(published.status).toBe("PUBLISHED");
    expect(published.publishedAt).toBeInstanceOf(Date);

    await service.setProjectStatus(id, "DRAFT");
    await service.setProjectStatus(id, "PUBLISHED");
    const republished = await prisma.project.findUniqueOrThrow({ where: { id } });
    expect(republished.publishedAt?.getTime()).toBe(published.publishedAt?.getTime());

    const cover = await prisma.media.findFirstOrThrow({
      where: { projectCovers: { some: { id } } },
    });
    await service.deleteProject(id);
    expect(await prisma.project.count({ where: { id } })).toBe(0);
    expect(await prisma.media.count({ where: { id: cover.id } })).toBe(0);
    expect(existsSync(localPath(cover.url))).toBe(false);
  });
});
