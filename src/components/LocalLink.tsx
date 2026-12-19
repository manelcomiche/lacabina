"use client";

import Link from "next/link";
import type { ComponentProps } from "react";
import { useLocalePath } from "@/lib/lang-context";

/**
 * next/link with the href written as the Catalan path ("/manual"): it points to the page in the
 * current language ("/en/manual" in English). Drop-in replacement: `import Link from "@/components/LocalLink"`.
 */
export default function LocalLink({ href, ...props }: ComponentProps<typeof Link>) {
  const to = useLocalePath();
  return <Link href={typeof href === "string" ? to(href) : href} {...props} />;
}
