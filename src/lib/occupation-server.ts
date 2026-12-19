// Server side of the general mode: the copilot reads an occupation's ILO tasks and ESCO skills
// from our own atlas (public/data/isco/<code>.json) from a validated ISCO code. It never takes
// a task or skill list from the client. Only imported by app/api/copilot/route.ts.
//
// The files are traced into the serverless function by next.config.ts
// (outputFileTracingIncludes) and copied with public/ into the Docker image.

import { readFile } from "node:fs/promises";
import path from "node:path";
import { ISCO_CODES } from "./isco-codes";
import { expandOccupation, type RawOccupationDetail } from "./occupation-format";
import type { OccupationDetail } from "./occupations";

const cache = new Map<string, Promise<OccupationDetail | null>>();

/** One occupation of the atlas, or null if the code is not one of the 427 or the file can't be read. */
export function readOccupation(code: string): Promise<OccupationDetail | null> {
  if (!ISCO_CODES.has(code)) return Promise.resolve(null);
  let p = cache.get(code);
  if (!p) {
    p = readFile(path.join(process.cwd(), "public", "data", "isco", `${code}.json`), "utf8")
      .then((t) => expandOccupation(JSON.parse(t) as RawOccupationDetail))
      .catch(() => {
        cache.delete(code);
        return null;
      });
    cache.set(code, p);
  }
  return p;
}
