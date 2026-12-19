import { RootDocument, rootMetadata, rootViewport } from "@/components/RootDocument";

// Root layout of the Catalan site: the original URLs, <html lang="ca">.
export const metadata = rootMetadata("ca");
export const viewport = rootViewport;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <RootDocument lang="ca">{children}</RootDocument>;
}