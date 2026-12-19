"use client";

import { messages } from "@/lib/i18n";
import { useT } from "@/lib/lang-context";
import Link from "../LocalLink";
import { PlaneGlyph } from "./PlaneGlyph";

const T = messages({
  ca: { back: "Enrere", backSr: " a l'etapa anterior" },
  en: { back: "Back", backSr: " to the previous stage" },
});

/** The panel footer's way back: an arrow on phones, "Enrere" on wider screens. */
export function BackLink({ href }: { href: string }) {
  const t = useT(T);
  return (
    <Link className="btn ghost small" href={href}>
      <span aria-hidden="true">←</span>
      <span className="hide-xs">&nbsp;{t.back}</span>
      <span className="sr-only">{t.backSr}</span>
    </Link>
  );
}

/** The panel footer's way forward. `disabled` keeps it in place, greyed out, until the step allows it. */
export function NextLink({ href, children, onClick, disabled }: { href: string; children: React.ReactNode; onClick?: () => void; disabled?: boolean }) {
  if (disabled)
    return (
      <span className="btn orange" role="link" aria-disabled="true">
        {children} <PlaneGlyph size={15} />
      </span>
    );
  return (
    <Link className="btn orange" href={href} onClick={onClick}>
      {children} <PlaneGlyph size={15} />
    </Link>
  );
}
