import { execFileSync } from "node:child_process";

/** Lance db-tasks.ts avec tsx (voir l'en-tête de ce fichier). */
export function runDbTask(task: "snapshot" | "restore"): void {
  execFileSync(process.execPath, ["--import", "tsx", "tests/e2e/db-tasks.ts", task], {
    stdio: "inherit",
  });
}
