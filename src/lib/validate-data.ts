// Checks for the JSON catalogues edited by hand (src/data/eines-ia.json, recursos.json,
// serveis-ocupacio-amb.json). They run when the module that loads a catalogue is first
// imported, so `next build` fails on a record the pages could not show correctly.

/** A text that is present and not blank. */
export const filled = (s: unknown): s is string => typeof s === "string" && s.trim() !== "";

/** A day as the catalogues date their checks: YYYY-MM-DD. */
export const isDay = (s: unknown): s is string => typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s);

/** An absolute https link. */
export const isHttps = (s: unknown): s is string => typeof s === "string" && /^https:\/\//.test(s);

/**
 * Throws if any record fails a check, naming the file, the record and every field that failed.
 * `check` gives, for each field, whether it is valid.
 */
export function assertRecords<T>(file: string, records: readonly T[], idOf: (r: T) => unknown, check: (r: T) => Record<string, boolean>): void {
  const errors = records.flatMap((r) => {
    const failed = Object.entries(check(r))
      .filter(([, ok]) => !ok)
      .map(([field]) => field);
    return failed.length ? [`record «${String(idOf(r) ?? "?")}»: ${failed.join(", ")}`] : [];
  });
  if (errors.length) throw new Error(`${file}: invalid ${errors.join("; ")}`);
}
