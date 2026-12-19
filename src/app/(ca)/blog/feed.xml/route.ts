import { blogFeed } from "@/components/blog/BlogPages";

// RSS 2.0 feed of the Catalan posts, generated at build time.
export const dynamic = "force-static";

export function GET() {
  return blogFeed("ca");
}
