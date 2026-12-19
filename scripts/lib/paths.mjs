// Paths shared by the scripts, independent of the folder they are run from.
import { readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

/** The app folder (the one with package.json). */
const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");

/** A path inside the app folder: appPath("public", "data", "isco"). */
export const appPath = (...parts) => join(ROOT, ...parts);

/** A file in the system's temporary folder, for screenshots, downloads and reports that are not kept. */
export const tmpPath = (name) => join(tmpdir(), name);

export const readJson = (path) => JSON.parse(readFileSync(path, "utf8"));
