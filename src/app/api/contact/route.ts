import type { NextRequest } from "next/server";
import { CONTACT_MAX_BODY_BYTES, type ContactResponse } from "@/features/messages/limits";
import { parseContactInput } from "@/features/messages/schemas";
import {
  createContactMessage,
  ipHashFromHeaders,
  isRateLimited,
  purgeExpiredIpHashes,
} from "@/features/messages/service";

function reply(body: ContactResponse, status: number): Response {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

/**
 * Formulaire de contact public (docs/architecture/05 §3).
 * Honeypot : réponse de succès identique, rien n'est enregistré.
 * Aucun email envoyé en V1. Aucune donnée saisie n'est journalisée.
 */
export async function POST(request: NextRequest): Promise<Response> {
  const contentType = request.headers.get("content-type") ?? "";
  if (!contentType.toLowerCase().startsWith("application/json")) {
    return reply({ ok: false, error: "invalid_request" }, 415);
  }

  const declaredLength = Number(request.headers.get("content-length") ?? "0");
  if (declaredLength > CONTACT_MAX_BODY_BYTES) {
    return reply({ ok: false, error: "invalid_request" }, 413);
  }

  let payload: unknown;
  try {
    const raw = await request.text();
    if (new TextEncoder().encode(raw).byteLength > CONTACT_MAX_BODY_BYTES) {
      return reply({ ok: false, error: "invalid_request" }, 413);
    }
    payload = JSON.parse(raw);
  } catch {
    return reply({ ok: false, error: "invalid_request" }, 400);
  }

  const result = parseContactInput(payload);
  switch (result.kind) {
    case "malformed":
      return reply({ ok: false, error: "invalid_request" }, 400);
    case "invalid-fields":
      return reply({ ok: false, error: "validation", fieldErrors: result.fieldErrors }, 422);
    case "spam":
      return reply({ ok: true }, 200);
    case "valid":
      break;
  }

  try {
    const ipHash = ipHashFromHeaders(request.headers);
    if (await isRateLimited(ipHash)) {
      return reply({ ok: false, error: "rate_limited" }, 429);
    }
    await createContactMessage(result.data, ipHash);
    // Minimisation des données : la purge n'empêche jamais l'envoi.
    await purgeExpiredIpHashes().catch(() => undefined);
    return reply({ ok: true }, 200);
  } catch (error) {
    // Seul le type d'erreur est journalisé : jamais le contenu du message ni l'IP.
    console.error(
      "[contact] échec d'enregistrement",
      error instanceof Error ? error.name : "inconnu",
    );
    return reply({ ok: false, error: "server" }, 500);
  }
}
