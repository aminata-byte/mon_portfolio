import { existsSync } from "node:fs";
import { vi } from "vitest";

if (existsSync(".env") && !process.env.DATABASE_URL) process.loadEnvFile(".env");

// Les directives de cache Next.js n'ont pas de sens hors du runtime Next : neutralisées en test.
vi.mock("next/cache", () => ({
  cacheLife: () => undefined,
  cacheTag: () => undefined,
}));
