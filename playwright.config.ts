import { existsSync } from "node:fs";
import { defineConfig, devices } from "@playwright/test";
import { ADMIN_STATE } from "./tests/e2e/constants";

/**
 * Tests de bout en bout (QA-01) contre le serveur de dev local et la base locale.
 * Un seul worker : les parcours modifient la base (projet, message, CV) puis la remettent en état.
 * Connexion admin : compte de test Clerk dédié (instance de développement), voir tests/e2e/README.md.
 */
if (existsSync(".env")) process.loadEnvFile(".env");

export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: false,
  workers: 1,
  retries: 0,
  forbidOnly: Boolean(process.env.CI),
  reporter: [["list"]],
  // Le serveur de dev compile chaque page à sa première visite : délais larges.
  timeout: 120_000,
  expect: { timeout: 30_000 },
  use: {
    baseURL: "http://localhost:3000",
    trace: "retain-on-failure",
    locale: "fr-FR",
  },
  projects: [
    { name: "setup", testMatch: /global\.setup\.ts/, teardown: "teardown" },
    // Sans session imposée : la remise en état de la base doit tourner même si la connexion a échoué.
    { name: "teardown", testMatch: /global\.teardown\.ts/, use: devices["Desktop Chrome"] },
    {
      name: "e2e",
      testMatch: /.*\.spec\.ts/,
      dependencies: ["setup"],
      use: { ...devices["Desktop Chrome"], storageState: ADMIN_STATE },
    },
  ],
  webServer: {
    command: "pnpm dev",
    url: "http://localhost:3000",
    reuseExistingServer: true,
    timeout: 180_000,
  },
});
