// Dated courses from the Generalitat's open data (SOC and Consorci per a la Formació
// Contínua), the same list for everybody: the browser filters it by occupation on the
// device, so the request carries nothing about the person (no query, no body).
// See lib/courses-feed.ts (download, cache) and lib/courses.ts (types, selection).

import { getCoursesFeed } from "@/lib/courses-feed";

export const dynamic = "force-dynamic";

export async function GET() {
  const feed = await getCoursesFeed();
  if (!feed) return Response.json({ error: "unavailable" }, { status: 503, headers: { "Cache-Control": "no-store" } });
  return Response.json(feed, { headers: { "Cache-Control": "public, max-age=1800, s-maxage=3600, stale-while-revalidate=86400" } });
}
