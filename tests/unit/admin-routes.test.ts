import { describe, expect, it } from "vitest";
import { isProtectedAdminPath } from "@/lib/auth/routes";

describe("isProtectedAdminPath", () => {
  it.each(["/admin", "/admin/", "/admin/projects", "/admin/projects/abc/edit", "/admin/login-x"])(
    "protège %s",
    (path) => expect(isProtectedAdminPath(path)).toBe(true),
  );

  it.each([
    "/",
    "/admin/login",
    "/admin/login/factor-one",
    "/administration",
    "/projects",
    "/api/contact",
  ])("laisse passer %s", (path) => expect(isProtectedAdminPath(path)).toBe(false));
});
