import "server-only";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { del, put } from "@vercel/blob";
import { getServerEnv } from "@/lib/env/server";

/**
 * Stockage des fichiers téléversés (ADR-005) : Vercel Blob en production,
 * dossier public/uploads/ en développement et en test (sans compte ni jeton).
 * Seul ce fichier connaît le fournisseur : en changer ne touche rien d'autre.
 */

export type StoredFile = { key: string; url: string };

export interface FileStorage {
  put(key: string, data: Uint8Array, contentType: string): Promise<StoredFile>;
  remove(file: StoredFile): Promise<void>;
}

/** Clés générées par le serveur uniquement : dossier/identifiant.extension, sans « .. ». */
const SAFE_KEY = /^[a-z0-9-]+(?:\/[a-z0-9-]+)*\.(?:jpg|png|webp|pdf)$/;

function assertSafeKey(key: string): void {
  if (!SAFE_KEY.test(key)) throw new Error("Clé de stockage invalide.");
}

const LOCAL_ROOT = path.join(process.cwd(), "public", "uploads");

const localStorage: FileStorage = {
  async put(key, data) {
    assertSafeKey(key);
    const target = path.join(LOCAL_ROOT, ...key.split("/"));
    await mkdir(path.dirname(target), { recursive: true });
    await writeFile(target, data, { flag: "wx" });
    return { key, url: `/uploads/${key}` };
  },
  async remove({ key }) {
    assertSafeKey(key);
    await unlink(path.join(LOCAL_ROOT, ...key.split("/"))).catch((error: unknown) => {
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
    });
  },
};

function blobStorage(token: string): FileStorage {
  return {
    async put(key, data, contentType) {
      assertSafeKey(key);
      const blob = await put(key, Buffer.from(data), {
        access: "public",
        contentType,
        token,
        addRandomSuffix: false,
      });
      return { key, url: blob.url };
    },
    async remove({ url }) {
      await del(url, { token });
    },
  };
}

export function getStorage(): FileStorage {
  const env = getServerEnv();
  if (env.BLOB_READ_WRITE_TOKEN) return blobStorage(env.BLOB_READ_WRITE_TOKEN);
  if (env.NODE_ENV === "production") {
    throw new Error("BLOB_READ_WRITE_TOKEN manquant : stockage indisponible en production.");
  }
  return localStorage;
}

/** Fichiers versionnés dans le dépôt (public/projets/…) : jamais supprimés par le CMS. */
export function isRepositoryFile(storageKey: string): boolean {
  return storageKey.startsWith("static/");
}
