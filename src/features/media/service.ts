import "server-only";
import { randomUUID } from "node:crypto";
import { prisma } from "@/lib/db/prisma";
import { sniffImage } from "@/lib/storage/image";
import { getStorage, isRepositoryFile } from "@/lib/storage";
import { IMAGE_UPLOAD } from "./limits";

export class UploadError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "UploadError";
  }
}

/**
 * Valide puis stocke une image : taille, format réel (octets), dimensions.
 * Le nom du fichier envoyé n'est jamais réutilisé : la clé est générée par le serveur.
 */
export async function saveImage(file: File, altText: string, folder: "projets"): Promise<string> {
  if (file.size === 0) throw new UploadError("Le fichier est vide.");
  if (file.size > IMAGE_UPLOAD.maxBytes) {
    throw new UploadError(`L'image dépasse ${IMAGE_UPLOAD.maxLabel}.`);
  }
  const bytes = new Uint8Array(await file.arrayBuffer());
  const image = sniffImage(bytes);
  if (!image) throw new UploadError("Format non reconnu : JPEG, PNG ou WebP uniquement.");
  if (image.width < 1 || image.height < 1 || image.width > 10000 || image.height > 10000) {
    throw new UploadError("Dimensions d'image invalides.");
  }

  const key = `${folder}/${randomUUID()}.${image.extension}`;
  const stored = await getStorage().put(key, bytes, image.mimeType);
  try {
    const media = await prisma.media.create({
      data: {
        storageKey: stored.key,
        url: stored.url,
        mimeType: image.mimeType,
        sizeBytes: bytes.byteLength,
        width: image.width,
        height: image.height,
        altText,
      },
      select: { id: true },
    });
    return media.id;
  } catch (error) {
    // Pas de fichier orphelin si l'écriture en base échoue.
    await getStorage()
      .remove(stored)
      .catch(() => undefined);
    throw error;
  }
}

/** Supprime un média s'il n'est plus utilisé (couverture ou CV). Fichiers du dépôt conservés. */
export async function deleteMediaIfUnused(mediaId: string): Promise<void> {
  const media = await prisma.media.findUnique({
    where: { id: mediaId },
    select: {
      id: true,
      storageKey: true,
      url: true,
      _count: { select: { projectCovers: true, resumes: true } },
    },
  });
  if (!media || media._count.projectCovers > 0 || media._count.resumes > 0) return;
  await prisma.media.delete({ where: { id: media.id } });
  if (!isRepositoryFile(media.storageKey)) {
    await getStorage().remove({ key: media.storageKey, url: media.url });
  }
}
