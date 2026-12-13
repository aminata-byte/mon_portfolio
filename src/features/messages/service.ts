import "server-only";
import { createHmac } from "node:crypto";
import { prisma } from "@/lib/db/prisma";
import { getServerEnv } from "@/lib/env/server";
import { CONTACT_RATE_LIMIT } from "./limits";
import type { ContactInput } from "./schemas";

// Clé de repli hors production uniquement : getServerEnv impose la vraie clé en production.
const DEV_FALLBACK_SECRET = "dev-only-contact-ip-secret-not-for-production";

/**
 * Empreinte HMAC-SHA256 de l'IP : permet la limitation de débit sans conserver l'IP brute.
 * Sans clé secrète, un simple hachage d'IPv4 serait réversible par force brute.
 */
export function hashIp(ip: string, secret: string): string {
  return createHmac("sha256", secret).update(ip).digest("hex");
}

/** Première adresse de `x-forwarded-for` (posée par l'hébergeur), sinon `x-real-ip`. */
export function clientIpFrom(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || headers.get("x-real-ip")?.trim() || "unknown";
}

export function ipHashFromHeaders(headers: Headers): string {
  const secret = getServerEnv().CONTACT_IP_SECRET ?? DEV_FALLBACK_SECRET;
  return hashIp(clientIpFrom(headers), secret);
}

/**
 * Limitation de débit persistée en base : compte les messages récents de la même empreinte.
 * Fonctionne quel que soit le nombre d'instances, sans dépendance supplémentaire.
 */
export async function isRateLimited(ipHash: string, now: Date = new Date()): Promise<boolean> {
  const since = new Date(now.getTime() - CONTACT_RATE_LIMIT.windowMs);
  const recent = await prisma.message.count({
    where: { ipHash, receivedAt: { gte: since } },
  });
  return recent >= CONTACT_RATE_LIMIT.max;
}

/** Enregistre un message entrant, toujours au statut UNREAD. */
export async function createContactMessage(input: ContactInput, ipHash: string): Promise<void> {
  await prisma.message.create({
    data: {
      name: input.name,
      email: input.email,
      subject: input.subject ?? null,
      body: input.message,
      status: "UNREAD",
      ipHash,
    },
  });
}

/** Les empreintes ne servent qu'à la limitation de débit (1 h) : effacées après 24 h. */
export const IP_HASH_RETENTION_MS = 24 * 60 * 60 * 1000;

export async function purgeExpiredIpHashes(now: Date = new Date()): Promise<number> {
  const result = await prisma.message.updateMany({
    where: {
      ipHash: { not: null },
      receivedAt: { lt: new Date(now.getTime() - IP_HASH_RETENTION_MS) },
    },
    data: { ipHash: null },
  });
  return result.count;
}
