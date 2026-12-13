import "server-only";
import { randomUUID } from "node:crypto";
import { prisma } from "@/lib/db/prisma";
import { getStorage } from "@/lib/storage";
import { isPdf } from "@/lib/storage/pdf";
import { UploadError, deleteMediaIfUnused } from "@/features/media/service";
import { RESUME_UPLOAD } from "./limits";
import { cleanResumeFilename } from "./schemas";

export class ResumeNotFoundError extends Error {
  constructor() {
    super("Ce CV n'existe plus.");
    this.name = "ResumeNotFoundError";
  }
}

/**
 * Remplace le CV courant : contrôle extension, taille et format réel (octets),
 * stocke le fichier sous une clé générée, puis active le nouveau CV en une transaction.
 * Les anciens CV et leurs fichiers sont ensuite supprimés : un seul CV est conservé en V1.
 */
export async function replaceResume(file: File): Promise<{ id: string }> {
  const filename = cleanResumeFilename(file.name);
  if (!filename) throw new UploadError("Le fichier doit être un PDF (extension .pdf).");
  if (file.size === 0) throw new UploadError("Le fichier est vide.");
  if (file.size > RESUME_UPLOAD.maxBytes) {
    throw new UploadError(`Le PDF dépasse ${RESUME_UPLOAD.maxLabel}.`);
  }
  const bytes = new Uint8Array(await file.arrayBuffer());
  if (!isPdf(bytes)) throw new UploadError("Ce fichier n'est pas un PDF valide.");

  const storage = getStorage();
  const stored = await storage.put(`cv/${randomUUID()}.pdf`, bytes, "application/pdf");

  let created: { id: string };
  let previous: { id: string; mediaId: string }[];
  try {
    [previous, created] = await prisma.$transaction(async (tx) => {
      const old = await tx.resume.findMany({ select: { id: true, mediaId: true } });
      const media = await tx.media.create({
        data: {
          storageKey: stored.key,
          url: stored.url,
          mimeType: "application/pdf",
          sizeBytes: bytes.byteLength,
        },
        select: { id: true },
      });
      await tx.resume.deleteMany({});
      const resume = await tx.resume.create({
        data: { mediaId: media.id, originalFilename: filename, isActive: true },
        select: { id: true },
      });
      return [old, resume] as const;
    });
  } catch (error) {
    // Pas de fichier orphelin si l'écriture en base échoue.
    await storage.remove(stored).catch(() => undefined);
    throw error;
  }

  // Nettoyage hors transaction : un échec ici laisse au pire un fichier inutilisé, pas un CV cassé.
  for (const old of previous) {
    await deleteMediaIfUnused(old.mediaId).catch((error: unknown) => {
      console.error(
        "[cms/cv] ancien fichier non supprimé",
        error instanceof Error ? error.name : "",
      );
    });
  }
  return created;
}

/** Publie ou retire le CV du site, sans supprimer le fichier. */
export async function setResumeActive(id: string, isActive: boolean): Promise<void> {
  const result = await prisma.resume.updateMany({ where: { id }, data: { isActive } });
  if (result.count === 0) throw new ResumeNotFoundError();
  if (isActive) {
    await prisma.resume.updateMany({ where: { id: { not: id } }, data: { isActive: false } });
  }
}
