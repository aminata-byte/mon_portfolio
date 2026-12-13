import { beforeEach, describe, expect, it, vi } from "vitest";

const { authMock, currentUserMock, redirectMock } = vi.hoisted(() => ({
  authMock: vi.fn(),
  currentUserMock: vi.fn(),
  redirectMock: vi.fn((url: string) => {
    throw new Error(`REDIRECT:${url}`);
  }),
}));

vi.mock("server-only", () => ({}));
vi.mock("@clerk/nextjs/server", () => ({ auth: authMock, currentUser: currentUserMock }));
vi.mock("next/navigation", () => ({ redirect: redirectMock }));

const { AdminAccessError, getAdminStatus, isAdminMetadata, requireAdmin } =
  await import("@/lib/auth/admin");

describe("isAdminMetadata", () => {
  it("accepte uniquement role === 'ADMIN'", () => {
    expect(isAdminMetadata({ role: "ADMIN" })).toBe(true);
    expect(isAdminMetadata({ role: "ADMIN", other: 1 })).toBe(true);
  });

  it("refuse les autres valeurs, casses et formes", () => {
    for (const value of [
      { role: "admin" },
      { role: "Admin" },
      { role: ["ADMIN"] },
      { role: null },
      { roles: "ADMIN" },
      {},
      null,
      undefined,
      "ADMIN",
      42,
    ]) {
      expect(isAdminMetadata(value)).toBe(false);
    }
  });
});

describe("getAdminStatus / requireAdmin", () => {
  beforeEach(() => {
    authMock.mockReset();
    currentUserMock.mockReset();
    redirectMock.mockClear();
  });

  it("non connecté : signed-out puis redirection vers /admin/login", async () => {
    authMock.mockResolvedValue({ userId: null });
    await expect(getAdminStatus()).resolves.toEqual({ state: "signed-out" });
    await expect(requireAdmin()).rejects.toThrow("REDIRECT:/admin/login");
  });

  it("connecté sans rôle : forbidden puis AdminAccessError", async () => {
    authMock.mockResolvedValue({ userId: "user_1" });
    currentUserMock.mockResolvedValue({ publicMetadata: {}, primaryEmailAddress: null });
    await expect(getAdminStatus()).resolves.toEqual({ state: "forbidden" });
    await expect(requireAdmin()).rejects.toBeInstanceOf(AdminAccessError);
  });

  it("connecté avec rôle ADMIN : identité retournée", async () => {
    authMock.mockResolvedValue({ userId: "user_1" });
    currentUserMock.mockResolvedValue({
      publicMetadata: { role: "ADMIN" },
      primaryEmailAddress: { emailAddress: "admin@example.test" },
    });
    await expect(requireAdmin()).resolves.toEqual({
      userId: "user_1",
      email: "admin@example.test",
    });
  });
});
