import { describe, expect, it } from "vitest";
import { CONTACT_LIMITS } from "@/features/messages/limits";
import { parseContactInput } from "@/features/messages/schemas";
import { clientIpFrom, hashIp } from "@/features/messages/service";

const valid = {
  name: "Awa Ndiaye",
  email: "awa@example.com",
  subject: "Collaboration",
  message: "Bonjour, j'aimerais échanger sur un projet.",
  website: "",
};

describe("parseContactInput", () => {
  it("accepte une entrée valide et nettoie les espaces", () => {
    const result = parseContactInput({ ...valid, name: "  Awa Ndiaye  " });
    expect(result.kind).toBe("valid");
    if (result.kind === "valid") expect(result.data.name).toBe("Awa Ndiaye");
  });

  it("rend le sujet vide facultatif", () => {
    const result = parseContactInput({ ...valid, subject: "   " });
    expect(result.kind).toBe("valid");
    if (result.kind === "valid") expect(result.data.subject).toBeUndefined();
  });

  it("retire les caractères de contrôle mais garde les retours à la ligne", () => {
    const result = parseContactInput({
      ...valid,
      message: "Bonjour\u0000 à vous,\nmerci beaucoup",
    });
    expect(result.kind).toBe("valid");
    if (result.kind === "valid")
      expect(result.data.message).toBe("Bonjour à vous,\nmerci beaucoup");
  });

  it("renvoie des erreurs par champ", () => {
    const result = parseContactInput({ ...valid, email: "pas-un-email", message: "court" });
    expect(result.kind).toBe("invalid-fields");
    if (result.kind === "invalid-fields") {
      expect(Object.keys(result.fieldErrors).sort()).toEqual(["email", "message"]);
    }
  });

  it("refuse un message trop long", () => {
    const result = parseContactInput({
      ...valid,
      message: "a".repeat(CONTACT_LIMITS.message.max + 1),
    });
    expect(result.kind).toBe("invalid-fields");
  });

  it("signale le honeypot rempli comme spam", () => {
    expect(parseContactInput({ ...valid, website: "https://spam.example" }).kind).toBe("spam");
  });

  it.each([
    ["clé inconnue", { ...valid, admin: true }],
    ["mauvais type", { ...valid, name: 42 }],
    ["champ manquant", { email: valid.email, message: valid.message }],
    ["tableau", [valid]],
    ["null", null],
  ])("rejette un payload anormal : %s", (_label, input) => {
    expect(parseContactInput(input).kind).toBe("malformed");
  });
});

describe("empreinte d'IP", () => {
  it("est stable, dépend de la clé et ne contient pas l'IP", () => {
    const a = hashIp("203.0.113.7", "k".repeat(32));
    expect(a).toBe(hashIp("203.0.113.7", "k".repeat(32)));
    expect(a).not.toBe(hashIp("203.0.113.7", "j".repeat(32)));
    expect(a).not.toContain("203.0.113.7");
    expect(a).toMatch(/^[0-9a-f]{64}$/);
  });

  it("lit la première adresse de x-forwarded-for", () => {
    expect(clientIpFrom(new Headers({ "x-forwarded-for": "198.51.100.1, 10.0.0.1" }))).toBe(
      "198.51.100.1",
    );
    expect(clientIpFrom(new Headers({ "x-real-ip": "198.51.100.2" }))).toBe("198.51.100.2");
    expect(clientIpFrom(new Headers())).toBe("unknown");
  });
});
