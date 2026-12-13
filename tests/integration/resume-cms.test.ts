/**
 * CMS-07 : remplacement, retrait et republication du CV contre la base locale
 * et le stockage local (public/uploads/). Le CV existant est restauré à la fin.
 */
import { existsSync } from "node:fs";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const hasDb = Boolean(process.env.DATABASE_URL);

function pdfFile(name: string, extra = ""): File {
  return new File([`%PDF-1.7\n% test CMS-07 ${extra}\n%%EOF`], name, { type: "application/pdf" });
}

function localPath(url: string): string {
  return path.join(process.cwd(), "public", ...url.split("/").filter(Boolean));
}

describe.skipIf(!hasDb)("CV (CMS)", async () => {
  const { prisma } = await import("@/lib/db/prisma");
  const { replaceResume, setResumeActive, ResumeNotFoundError } =
    await import("@/features/resume/service");
  const { getResumeForAdmin, toPublicResume } = await import("@/features/resume/queries");
  const { UploadError } = await import("@/features/media/service");

  type Snapshot = Awaited<ReturnType<typeof takeSnapshot>>;
  async function takeSnapshot() {
    return prisma.resume.findMany({ include: { media: true } });
  }
  let original: Snapshot = [];

  beforeAll(async () => {
    original = await takeSnapshot();
  });

  afterAll(async () => {
    // Supprime les CV de test (fichiers compris), puis remet le CV d'origine.
    const current = await takeSnapshot();
    await prisma.resume.deleteMany({});
    for (const resume of current) {
      if (original.some((o) => o.media.id === resume.media.id)) continue;
      await prisma.media.delete({ where: { id: resume.media.id } }).catch(() => undefined);
      if (resume.media.url.startsWith("/uploads/")) {
        const { rm } = await import("node:fs/promises");
        await rm(localPath(resume.media.url), { force: true });
      }
    }
    for (const resume of original) {
      const { media } = resume;
      await prisma.media.upsert({ where: { id: media.id }, update: {}, create: media });
      await prisma.resume.create({
        data: {
          id: resume.id,
          mediaId: media.id,
          originalFilename: resume.originalFilename,
          isActive: resume.isActive,
        },
      });
    }
    await prisma.$disconnect();
  });

  it("remplace le CV : un seul CV conservé, publié, ancien fichier supprimé", async () => {
    await replaceResume(pdfFile("Premier CV.pdf", "1"));
    const first = await getResumeForAdmin();
    expect(first?.originalFilename).toBe("Premier CV.pdf");
    expect(first?.isActive).toBe(true);
    expect(first?.url).toMatch(/^\/uploads\/cv\/[0-9a-f-]{36}\.pdf$/);
    expect(existsSync(localPath(first!.url))).toBe(true);

    await replaceResume(pdfFile("Second CV.pdf", "2"));
    expect(await prisma.resume.count()).toBe(1);
    const second = await getResumeForAdmin();
    expect(second?.originalFilename).toBe("Second CV.pdf");
    expect(existsSync(localPath(first!.url))).toBe(false);
    expect(await prisma.media.count({ where: { url: first!.url } })).toBe(0);
  });

  it("conserve les fichiers versionnés du dépôt lors d'un remplacement", async () => {
    const repoFile = original.find((r) => r.media.storageKey.startsWith("static/"));
    if (!repoFile) return;
    expect(existsSync(localPath(repoFile.media.url))).toBe(true);
  });

  it("refuse un faux PDF, une mauvaise extension et un fichier trop lourd, sans rien changer", async () => {
    const before = await getResumeForAdmin();
    await expect(replaceResume(new File(["<html>"], "cv.pdf"))).rejects.toBeInstanceOf(UploadError);
    await expect(replaceResume(pdfFile("cv.docx"))).rejects.toBeInstanceOf(UploadError);
    const heavy = new File([new Uint8Array(4 * 1024 * 1024 + 1)], "lourd.pdf");
    await expect(replaceResume(heavy)).rejects.toBeInstanceOf(UploadError);
    expect((await getResumeForAdmin())?.id).toBe(before?.id);
  });

  it("retire puis republie le CV sans supprimer le fichier", async () => {
    const resume = await getResumeForAdmin();
    await setResumeActive(resume!.id, false);
    expect((await getResumeForAdmin())?.isActive).toBe(false);
    expect(await prisma.resume.count({ where: { isActive: true } })).toBe(0);
    expect(existsSync(localPath(resume!.url))).toBe(true);

    await setResumeActive(resume!.id, true);
    expect((await getResumeForAdmin())?.isActive).toBe(true);
    await expect(setResumeActive("inexistant", true)).rejects.toBeInstanceOf(ResumeNotFoundError);
  });

  it("produit un lien public de téléchargement", () => {
    expect(toPublicResume({ url: "/cv/a.pdf", sizeBytes: 63_488 })).toEqual({
      href: "/cv/a.pdf",
      downloadName: "Aminata_DIANE_CV.pdf",
      sizeLabel: "62 Ko",
    });
    expect(
      toPublicResume({ url: "https://x.public.blob.vercel-storage.com/cv/a.pdf", sizeBytes: 10 })
        .href,
    ).toBe("https://x.public.blob.vercel-storage.com/cv/a.pdf?download=1");
  });
});
