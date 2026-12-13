/**
 * CMS-06 : cycle de vie d'un message (lecture, statuts, archivage, suppression)
 * et purge des empreintes d'IP après 24 h (ADR-012).
 */
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const hasDb = Boolean(process.env.DATABASE_URL);
const DOMAIN = "@test-cms06.invalid";

describe.skipIf(!hasDb)("messages (CMS)", async () => {
  const { prisma } = await import("@/lib/db/prisma");
  const admin = await import("@/features/messages/admin/service");
  const { purgeExpiredIpHashes } = await import("@/features/messages/service");

  async function cleanup() {
    await prisma.message.deleteMany({ where: { email: { endsWith: DOMAIN } } });
  }
  beforeAll(cleanup);
  afterAll(async () => {
    await cleanup();
    await prisma.$disconnect();
  });

  async function create(tag: string, extra: { receivedAt?: Date; ipHash?: string } = {}) {
    return prisma.message.create({
      data: {
        name: "Test",
        email: `${tag}${DOMAIN}`,
        body: "Bonjour,\nmessage de test.",
        ...extra,
      },
    });
  }

  it("ouverture : UNREAD → READ une seule fois, sans toucher aux archivés", async () => {
    const message = await create("lecture");
    expect(await admin.markMessageRead(message.id)).toBe(true);
    const read = await prisma.message.findUniqueOrThrow({ where: { id: message.id } });
    expect(read.status).toBe("READ");
    expect(read.readAt).toBeInstanceOf(Date);
    expect(await admin.markMessageRead(message.id)).toBe(false);

    await admin.setMessageStatus(message.id, "ARCHIVED");
    expect(await admin.markMessageRead(message.id)).toBe(false);
    const archived = await prisma.message.findUniqueOrThrow({ where: { id: message.id } });
    expect(archived.status).toBe("ARCHIVED");
    expect(archived.archivedAt).toBeInstanceOf(Date);
    expect(archived.readAt?.getTime()).toBe(read.readAt?.getTime());
  });

  it("garde des dates cohérentes : non lu efface readAt, désarchiver efface archivedAt", async () => {
    const message = await create("statuts");
    await admin.setMessageStatus(message.id, "ARCHIVED");
    await admin.setMessageStatus(message.id, "UNREAD");
    const unread = await prisma.message.findUniqueOrThrow({ where: { id: message.id } });
    expect(unread).toMatchObject({ status: "UNREAD", readAt: null, archivedAt: null });
  });

  it("filtre la boîte de réception, prévisualise et supprime", async () => {
    const inbox = await admin.listMessages("INBOX");
    expect(inbox.every((row) => row.status !== "ARCHIVED")).toBe(true);
    const archived = await admin.listMessages("ARCHIVED");
    const mine = archived.find((row) => row.email === `lecture${DOMAIN}`);
    expect(mine?.preview).toBe("Bonjour, message de test.");

    const message = await create("suppression");
    await admin.deleteMessage(message.id);
    expect(await admin.getMessage(message.id)).toBeNull();
    await expect(admin.deleteMessage(message.id)).rejects.toBeInstanceOf(
      admin.MessageNotFoundError,
    );
  });

  it("efface les empreintes d'IP de plus de 24 h, garde les récentes", async () => {
    const old = await create("ip-ancien", {
      receivedAt: new Date(Date.now() - 25 * 60 * 60 * 1000),
      ipHash: "a".repeat(64),
    });
    const recent = await create("ip-recent", { ipHash: "b".repeat(64) });
    await purgeExpiredIpHashes();
    expect((await prisma.message.findUniqueOrThrow({ where: { id: old.id } })).ipHash).toBeNull();
    expect((await prisma.message.findUniqueOrThrow({ where: { id: recent.id } })).ipHash).toBe(
      "b".repeat(64),
    );
  });
});
