import Link from "next/link";
import type { PagePath } from "@/lib/i18n";

/**
 * Notice at the top of the English legal pages: they are translations, and the Catalan page
 * is the legally binding one. The link always points to the Catalan URL (plain next/link).
 */
export function CatalanPrevails({ href, title }: { href: PagePath; title: string }) {
  return (
    <p className="note" role="note">
      <b>English translation for information only.</b> The Catalan version of this page is the legally binding one and prevails in case of any discrepancy:{" "}
      <Link href={href} hrefLang="ca">
        <span lang="ca">{title}</span> (Catalan)
      </Link>
      .
    </p>
  );
}
