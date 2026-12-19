import { BlogIndexPage, blogIndexMetadata } from "@/components/blog/BlogPages";

export const metadata = blogIndexMetadata("en");

export default function BlogIndex() {
  return <BlogIndexPage lang="en" />;
}
