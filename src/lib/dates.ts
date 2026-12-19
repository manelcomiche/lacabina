// Days as LaCabina counts and shows them. Free of imports: used by the server (metrics, the
// courses feed) and the browser (the resource lists, the logbook, the PDF).

/**
 * A day as YYYY-MM-DD in Catalonia (today by default), whatever the time zone of the server or
 * the browser: a dated course or resource ends, and a counter's day starts, at midnight there.
 */
export function dayInCatalonia(now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Madrid", year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
}

/** A day as the logbook and the passport show it, the same in every language: "19/12/2026". */
export function shortDate(d = new Date()): string {
  return d.toLocaleDateString("ca-ES", { day: "2-digit", month: "2-digit", year: "numeric" });
}
