import { RootDocument, rootMetadata, rootViewport } from "@/components/RootDocument";

// Root layout of the English site: everything under /en, <html lang="en">.
export const metadata = rootMetadata("en");
export const viewport = rootViewport;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <RootDocument lang="en">{children}</RootDocument>;
}