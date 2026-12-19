// Loads prototype/.env.local, the same file `next dev` reads, for scripts that need its variables.
// Variables already set in the environment win over the file.
import { existsSync } from "node:fs";
import { appPath } from "./paths.mjs";

export function loadEnvLocal() {
  const file = appPath(".env.local");
  if (existsSync(file)) process.loadEnvFile(file);
}
