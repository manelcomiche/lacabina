"use client";

import styles from "@/components/occupation.module.css";
import { useLang, useT } from "@/lib/lang-context";
import { generalIsco, PILOT_ISCO } from "@/lib/occupation-journey";
import { occupationName } from "@/lib/occupations";
import { useStore } from "@/lib/store";
import type { useOccupationDetail } from "@/lib/use-occupation";
import { T } from "./texts";

/** Which occupation the journey uses, with a way to change it. */
export function OccupationLine({ occ, onChange }: { occ: ReturnType<typeof useOccupationDetail>; onChange: () => void }) {
  const { occupation } = useStore();
  const lang = useLang();
  const t = useT(T);
  const isco = generalIsco(occupation);
  const detail = occ.status === "ready" ? occ.detail : null;
  return (
    <p className={styles.current}>
      <span className="muted">{t.yourJob}</span>
      {isco ? (
        <b>{detail ? `${occupationName(detail, lang)} · ISCO ${detail.code}` : occ.status === "error" ? `ISCO ${isco}` : "…"}</b>
      ) : occupation === PILOT_ISCO ? (
        <b>{t.pilotName}</b>
      ) : (
        <span>{t.notChosen}</span>
      )}
      <button type="button" className={styles.linkBtn} onClick={onChange}>
        {occupation ? t.change : t.choose}
      </button>
    </p>
  );
}
