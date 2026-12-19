import { BlogIndexPage, blogIndexMetadata } from "@/components/blog/BlogPages";

export const metadata = blogIndexMetadata("ca");

export default function BlogIndex() {
  return <BlogIndexPage lang="ca" />;
}
