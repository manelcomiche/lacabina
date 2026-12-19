"use client";

import Link from "@/components/LocalLink";
import { useT } from "@/lib/lang-context";
import { T } from "./texts";

/** What the stamped skills add to the passport, and why they are worth more than the time AI saves. */
export function SkillsPreview({ count, names }: { count: number; names: string[] }) {
  const t = useT(T);
  return (
    <>
      <div className="pp-preview">
        <b>{t.inPassport}</b>{" "}
        {count ? (
          <>
            {t.competences(count)} · <Link href="/passaport">{t.look}</Link>
          </>
        ) : (
          <span className="muted">{t.noneYet}</span>
        )}
        {!!count && (
          <div className="skill-chips">
            {names.map((n) => (
              <span key={n} className="skill">
                <i>✓</i>
                {n}
              </span>
            ))}
          </div>
        )}
      </div>
      <div className="note">
        <b>{t.gain}</b>
        {t.gainText}
      </div>
    </>
  );
}
