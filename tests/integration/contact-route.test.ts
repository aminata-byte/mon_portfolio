/**
 * Route publique `POST /api/contact` (docs/architecture/05 §3), contre la base locale.
 * Les messages de test utilisent un domaine réservé et sont supprimés après coup.
 */
import { NextRequest } from "next/server";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { CONTACT_RATE_LIMIT } from "@/features/messages/limits";

const hasDb = Boolean(process.env.DATABASE_URL);
const DOMAIN = "@test-pub04.invalid";

describe.skipIf(!hasDb)("POST /api/contact", async () => {
  const { prisma } = await import("@/lib/db/prisma");
  const { POST } = await import("@/app/api/contact/route");

  let ipCounter = 0;
  function uniqueIp(): string {
    ipCounter += 1;
    return `192.0.2.${ipCounter}`;
  }

  function send(body: unknown, ip: string, contentType = "application/json") {
    return POST(
      new NextRequest("http://localhost/api/contact", {
        method: "POST",
        headers: { "content-type": contentType, "x-forwarded-for": ip },
        body: typeof body === "string" ? body : JSON.stringify(body),
      }),
    );
  }

  const valid = (tag: string) => ({
    name: "Test PUB-04",
    email: `${tag}${DOMAIN}`,
    message: "Message de test automatisé, à supprimer.",
  });

  async function cleanup() {
    await prisma.message.deleteMany({ where: { email: { endsWith: DOMAIN } } });
  }
  beforeAll(cleanup);
  afterAll(async () => {
    await cleanup();
    await prisma.$disconnect();
  });

  it("enregistre un message valide en UNREAD avec une empreinte d'IP", async () => {
    const ip = uniqueIp();
    const response = await send(valid("ok"), ip);
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true });

    const stored = await prisma.message.findFirstOrThrow({ where: { email: `ok${DOMAIN}` } });
    expect(stored.status).toBe("UNREAD");
    expect(stored.subject).toBeNull();
    expect(stored.ipHash).toMatch(/^[0-9a-f]{64}$/);
    expect(stored.ipHash).not.toContain(ip);
  });

  it("conserve les caractères accentués à l'identique", async () => {
    const accented = "Éléonore Gaïa — à, é, è, ê, ë, î, ï, ô, ù, ç, œ";
    const response = await send(
      {
        ...valid("accents"),
        name: "Aïssatou Ndiayé",
        subject: "Sujet accentué",
        message: accented,
      },
      uniqueIp(),
    );
    expect(response.status).toBe(200);

    const stored = await prisma.message.findFirstOrThrow({
      where: { email: `accents${DOMAIN}` },
    });
    expect(stored.name).toBe("Aïssatou Ndiayé");
    expect(stored.subject).toBe("Sujet accentué");
    expect(stored.body).toBe(accented);
  });

  it("répond comme un succès au honeypot sans rien enregistrer", async () => {
    const response = await send({ ...valid("spam"), website: "x" }, uniqueIp());
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true });
    expect(await prisma.message.count({ where: { email: `spam${DOMAIN}` } })).toBe(0);
  });

  it("renvoie les erreurs de champ en 422", async () => {
    const response = await send({ ...valid("bad"), email: "invalide" }, uniqueIp());
    expect(response.status).toBe(422);
    const body = await response.json();
    expect(body.error).toBe("validation");
    expect(body.fieldErrors.email).toBeTypeOf("string");
  });

  it("rejette un JSON invalide, un payload anormal et un mauvais type de contenu", async () => {
    expect((await send("{pas du json", uniqueIp())).status).toBe(400);
    expect((await send({ ...valid("x"), role: "ADMIN" }, uniqueIp())).status).toBe(400);
    expect((await send("name=a", uniqueIp(), "application/x-www-form-urlencoded")).status).toBe(
      415,
    );
  });

  it("rejette un corps trop volumineux", async () => {
    const response = await send({ ...valid("big"), message: "a".repeat(20_000) }, uniqueIp());
    expect(response.status).toBe(413);
  });

  it(`limite à ${CONTACT_RATE_LIMIT.max} messages par heure et par IP`, async () => {
    const ip = uniqueIp();
    for (let i = 0; i < CONTACT_RATE_LIMIT.max; i += 1) {
      expect((await send(valid(`rate${i}`), ip)).status).toBe(200);
    }
    const blocked = await send(valid("rate-over"), ip);
    expect(blocked.status).toBe(429);
    expect(await blocked.json()).toEqual({ ok: false, error: "rate_limited" });
    expect((await send(valid("rate-other"), uniqueIp())).status).toBe(200);
  });
});
