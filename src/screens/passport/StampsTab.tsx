"use client";

import { Stamp, Wings } from "@/components/metaphors";
import type { StampId } from "@/lib/data";
import { useT } from "@/lib/lang-context";
import { useStore } from "@/lib/store";
import { useData } from "@/lib/use-data";
import { T } from "./texts";
import { hoursMinutes, type Passport } from "./use-passport";

/** «Segells»: the licence earned with practice time, and the stamps of the stages done. */
export function StampsTab({ p }: { p: Passport }) {
  const { stamps } = useStore();
  const t = useT(T);
  const { STAMPS } = useData();
  const { licence, minutes } = p;
  return (
    <>
      <div className="licence">
        <Wings code={licence.current.code} size={42} />
        <div>
          <b>{licence.current.name}</b>
          <div className="muted small">
            {t.practised(hoursMinutes(minutes))}
            {licence.next ? t.toNext(licence.next.min - minutes, licence.next.name) : t.maxLicence}
          </div>
          <div className="progress">
            <i style={{ width: `${Math.round(licence.progress * 100)}%` }} />
          </div>
        </div>
      </div>
      <div className="stamp-grid">
        {(Object.keys(STAMPS) as StampId[]).map((id) => (
          <Stamp key={id} id={id} earned={stamps.includes(id)} size={88} />
        ))}
      </div>
      <p className="muted small pp-stamps-note">{t.stampsNote}</p>
    </>
  );
}
