import type { MetadataRoute } from "next";
import { SITE } from "@/lib/seo";

// Search engines and AI assistants (GPTBot, ClaudeBot, PerplexityBot…) are all welcome; only the
// API routes (/api/: copilot, counters, courses, health) are off limits. Pages that show the
// visitor's own data say noindex themselves (lib/route-meta.ts) and are not in the sitemap.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: "/api/" },
    sitemap: `${SITE.url}/sitemap.xml`,
    host: SITE.url,
  };
}
