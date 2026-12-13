/**
 * Sauvegarde / remise en état de la base locale autour des tests E2E.
 * Exécuté avec tsx (le client Prisma généré n'est pas chargeable par Playwright).
 *
 *   tsx tests/e2e/db-tasks.ts snapshot   avant les tests
 *   tsx tests/e2e/db-tasks.ts restore    après les tests (même en cas d'échec)
 *
 * Refuse toute base autre que locale.
 */
import { copyFileSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../../src/generated/prisma/client";
import { E2E } from "./constants";

const STATE_DIR = "tests/e2e/.state";
const SNAPSHOT = path.join(STATE_DIR, "resume.json");

type Snapshot = {
  resumes: { id: string; originalFilename: string; isActive: boolean; mediaId: string }[];
  media: {
    id: string;
    storageKey: string;
    url: string;
    mimeType: string;
    sizeBytes: number;
    backup: string | null;
  }[];
};

const uploadPath = (url: string) => path.join("public", ...url.split("/").filter(Boolean));

async function snapshot(prisma: PrismaClient): Promise<void> {
  mkdirSync(STATE_DIR, { recursive: true });
  const resumes = await prisma.resume.findMany({ include: { media: true } });
  const data: Snapshot = { resumes: [], media: [] };
  for (const resume of resumes) {
    const { media } = resume;
    let backup: string | null = null;
    // Fichier téléversé (non versionné) : copié, car un remplacement de CV le supprime.
    if (media.url.startsWith("/uploads/") && existsSync(uploadPath(media.url))) {
      backup = path.join(STATE_DIR, `backup-${media.id}.pdf`);
      copyFileSync(uploadPath(media.url), backup);
    }
    data.media.push({
      id: media.id,
      storageKey: media.storageKey,
      url: media.url,
      mimeType: media.mimeType,
      sizeBytes: media.sizeBytes,
      backup,
    });
    data.resumes.push({
      id: resume.id,
      originalFilename: resume.originalFilename,
      isActive: resume.isActive,
      mediaId: media.id,
    });
  }
  writeFileSync(SNAPSHOT, JSON.stringify(data, null, 2));
  console.log(`Sauvegarde : ${data.resumes.length} CV.`);
}

async function restore(prisma: PrismaClient): Promise<void> {
  const projects = await prisma.project.deleteMany({
    where: { slug: { startsWith: E2E.slugPrefix } },
  });
  const messages = await prisma.message.deleteMany({
    where: { email: { endsWith: E2E.emailDomain } },
  });

  if (existsSync(SNAPSHOT)) {
    const data = JSON.parse(readFileSync(SNAPSHOT, "utf8")) as Snapshot;
    const keep = new Set(data.media.map((media) => media.id));
    const current = await prisma.resume.findMany({ include: { media: true } });
    await prisma.resume.deleteMany({});
    // CV téléversés par les tests : base et fichier supprimés.
    for (const { media } of current) {
      if (keep.has(media.id)) continue;
      await prisma.media.delete({ where: { id: media.id } }).catch(() => undefined);
      if (media.url.startsWith("/uploads/")) rmSync(uploadPath(media.url), { force: true });
    }
    for (const { backup, ...media } of data.media) {
      await prisma.media.upsert({ where: { id: media.id }, update: {}, create: media });
      if (backup && existsSync(backup) && !existsSync(uploadPath(media.url))) {
        mkdirSync(path.dirname(uploadPath(media.url)), { recursive: true });
        copyFileSync(backup, uploadPath(media.url));
      }
    }
    for (const resume of data.resumes) await prisma.resume.create({ data: resume });
    console.log(`Remise en état : ${data.resumes.length} CV restauré(s).`);
  }
  console.log(`Nettoyage : ${projects.count} projet(s), ${messages.count} message(s) de test.`);
}

async function main(): Promise<void> {
  if (existsSync(".env")) process.loadEnvFile(".env");
  const connectionString = process.env.DATABASE_URL ?? "";
  const host = (() => {
    try {
      return new URL(connectionString).hostname;
    } catch {
      return "";
    }
  })();
  if (!["localhost", "127.0.0.1"].includes(host)) {
    throw new Error("Tests E2E : base locale uniquement (DATABASE_URL sur localhost).");
  }
  const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });
  try {
    const task = process.argv[2];
    if (task === "snapshot") await snapshot(prisma);
    else if (task === "restore") await restore(prisma);
    else throw new Error("Usage : db-tasks.ts snapshot|restore");
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : "Erreur inconnue");
  process.exitCode = 1;
});
