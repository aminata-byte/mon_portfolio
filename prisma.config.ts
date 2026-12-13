import { existsSync } from "node:fs";
import { defineConfig } from "prisma/config";

// Chargement natif de .env (Node >= 20.12) : pas de dépendance dotenv.
// En CI ou sur Vercel, les variables viennent de l'environnement.
if (existsSync(".env")) {
  process.loadEnvFile(".env");
}

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    // Non requis pour `prisma generate` ; requis pour migrate / seed.
    url: process.env["DATABASE_URL"],
  },
});
