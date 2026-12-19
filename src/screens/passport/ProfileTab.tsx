"use client";

import type { ReactNode } from "react";
import { EuropassExport } from "@/components/EuropassExport";
import Link from "@/components/LocalLink";
import { Icon } from "@/components/ui";
import { optionalSteps } from "@/lib/journey";
import { useLang, useT } from "@/lib/lang-context";
import { useStore } from "@/lib/store";
import { PassportCard } from "./PassportCard";
import { T } from "./texts";
import type { Passport } from "./use-passport";

/** «Per anar més lluny»: the optional steps, each adding something to the passport. */
function FurtherSteps() {
  const { stamps, log, occupation } = useStore();
  const lang = useLang();
  const t = useT(T);
  return (
    <section className="further no-print" aria-labelledby="further-h">
      <h2 id="further-h">{t.furtherTitle}</h2>
      <p className="muted small">{t.furtherLede}</p>
      <ul>
        {optionalSteps(lang).map((s) => {
          const done = s.done({ stamps, log });
          return (
            <li key={s.path}>
              <Link href={s.path === "/taller" && occupation ? `/taller?isco=${occupation}` : s.path}>
                <b>
                  {done && <span aria-hidden="true">✓ </span>}
                  {s.short}
                </b>
                <span className="muted">
                  {" "}
                  · {s.time}
                  {done ? t.furtherDone : ""}
                </span>
                <small>{s.does}</small>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/** «Perfil»: the passport card, then the invitation to the landing (if any), the Europass export and the optional steps. */
export function ProfileTab({ p, invite }: { p: Passport; invite: ReactNode }) {
  const t = useT(T);
  return (
    <>
      <PassportCard p={p} />
      <p className="muted small pp-private">
        <Icon name="lock" size={13} /> {t.privateNote}
      </p>
      {invite}
      <EuropassExport occupation={p.occupationInfo} tasks={p.keptLabels} />
      <FurtherSteps />
    </>
  );
}
