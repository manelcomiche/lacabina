import type { Metadata } from "next";
import { BlogPostPage, blogPostMetadata, blogPostParams } from "@/components/blog/BlogPages";

// Every post is generated at build time; any other slug is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return blogPostParams("ca");
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return blogPostMetadata("ca", (await params).slug);
}

export default async function BlogPost({ params }: Props) {
  return <BlogPostPage lang="ca" slug={(await params).slug} />;
}
