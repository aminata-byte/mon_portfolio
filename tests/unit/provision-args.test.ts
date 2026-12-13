import { describe, expect, it } from "vitest";
import { parseProvisionArgs } from "@/lib/auth/provision-args";

describe("parseProvisionArgs", () => {
  it("attribue le rôle par défaut et normalise l'email", () => {
    expect(parseProvisionArgs(["  Admin@Example.TEST "])).toEqual({
      ok: true,
      value: { email: "admin@example.test", action: "grant" },
    });
  });

  it("accepte --revoke avant ou après l'email", () => {
    for (const argv of [
      ["a@example.test", "--revoke"],
      ["--revoke", "a@example.test"],
    ]) {
      expect(parseProvisionArgs(argv)).toEqual({
        ok: true,
        value: { email: "a@example.test", action: "revoke" },
      });
    }
  });

  it.each([
    [[]],
    [["a@example.test", "b@example.test"]],
    [["pas-un-email"]],
    [["a@example.test", "--force"]],
    [[`${"a".repeat(250)}@example.test`]],
  ])("refuse %j", (argv) => {
    expect(parseProvisionArgs(argv).ok).toBe(false);
  });
});
