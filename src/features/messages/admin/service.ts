import "server-only";
import type { MessageStatus } from "@/generated/prisma/client";
import { prisma } from "@/lib/db/prisma";

/**
 * Messages reçus (CMS-06). Aucune vérification d'accès ici :
 * pages et Server Actions appellent requireAdmin() avant.
 */

export const MESSAGE_STATUSES: readonly MessageStatus[] = ["UNREAD", "READ", "ARCHIVED"];

export function isMessageStatus(value: unknown): value is MessageStatus {
  return typeof value === "string" && (MESSAGE_STATUSES as readonly string[]).includes(value);
}

export class MessageNotFoundError extends Error {
  constructor() {
    super("Message introuvable.");
    this.name = "MessageNotFoundError";
  }
}

export type AdminMessageRow = {
  id: string;
  name: string;
  email: string;
  subject: string | null;
  preview: string;
  status: MessageStatus;
  receivedAt: Date;
};

export type AdminMessage = AdminMessageRow & {
  body: string;
  readAt: Date | null;
  archivedAt: Date | null;
};

/** Boîte de réception par défaut : tout sauf les archivés. */
export async function listMessages(
  filter: MessageStatus | "INBOX" | "ALL",
): Promise<AdminMessageRow[]> {
  const where =
    filter === "ALL"
      ? {}
      : filter === "INBOX"
        ? { status: { not: "ARCHIVED" as const } }
        : { status: filter };
  const rows = await prisma.message.findMany({
    where,
    orderBy: { receivedAt: "desc" },
    take: 200,
    select: {
      id: true,
      name: true,
      email: true,
      subject: true,
      body: true,
      status: true,
      receivedAt: true,
    },
  });
  return rows.map(({ body, ...row }) => ({
    ...row,
    preview: body.replace(/\s+/g, " ").slice(0, 140),
  }));
}

export async function countMessagesByStatus(): Promise<Record<MessageStatus, number>> {
  const rows = await prisma.message.groupBy({ by: ["status"], _count: { _all: true } });
  const counts: Record<MessageStatus, number> = { UNREAD: 0, READ: 0, ARCHIVED: 0 };
  for (const row of rows) counts[row.status] = row._count._all;
  return counts;
}

export async function countUnreadMessages(): Promise<number> {
  return prisma.message.count({ where: { status: "UNREAD" } });
}

export async function getMessage(id: string): Promise<AdminMessage | null> {
  const row = await prisma.message.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      email: true,
      subject: true,
      body: true,
      status: true,
      receivedAt: true,
      readAt: true,
      archivedAt: true,
    },
  });
  return row ? { ...row, preview: row.body.slice(0, 140) } : null;
}

/**
 * Change le statut en gardant les dates cohérentes :
 * READ fixe readAt (une fois), UNREAD l'efface, ARCHIVED fixe archivedAt, en sortir l'efface.
 */
export async function setMessageStatus(id: string, status: MessageStatus): Promise<void> {
  const current = await prisma.message.findUnique({
    where: { id },
    select: { readAt: true },
  });
  if (!current) throw new MessageNotFoundError();
  const now = new Date();
  await prisma.message.update({
    where: { id },
    data: {
      status,
      readAt: status === "UNREAD" ? null : (current.readAt ?? now),
      archivedAt: status === "ARCHIVED" ? now : null,
    },
  });
}

/** Ouverture d'un message : passe UNREAD → READ, sans toucher aux autres statuts. */
export async function markMessageRead(id: string): Promise<boolean> {
  const result = await prisma.message.updateMany({
    where: { id, status: "UNREAD" },
    data: { status: "READ", readAt: new Date() },
  });
  return result.count > 0;
}

export async function deleteMessage(id: string): Promise<void> {
  const result = await prisma.message.deleteMany({ where: { id } });
  if (result.count === 0) throw new MessageNotFoundError();
}
