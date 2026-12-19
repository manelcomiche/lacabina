"use client";

import { MunicipalitySelect } from "@/components/municipality/MunicipalityPicker";
import { useMunicipality } from "@/hooks/useMunicipality";
import { talkOptions, type PlanOption } from "@/lib/flight-plan";
import { useLang, useT } from "@/lib/lang-context";
import { OUTSIDE_AMB, RESOURCE_BY_ID } from "@/lib/resources";
import styles from "./FlightPlan.module.css";
import { Options } from "./Options";
import { T } from "./texts";

/** "Parlar-ne amb algú": the SOC and, once the person picks a municipality of the AMB, its employment service. */
export function TalkPicker({ demo, current, onPick }: { demo: boolean; current: string | null; onPick: (o: PlanOption) => void }) {
  const t = useT(T);
  const lang = useLang();
  // The same municipality as on /recursos and /rutes, kept in this browser only (never sent or
  // counted). The example journey (?demo) never writes to the browser.
  const [municipality, change] = useMunicipality(!demo);
  const xaloc = RESOURCE_BY_ID["xaloc"];
  return (
    <>
      <MunicipalitySelect value={municipality} onChange={change} variant="compact" />
      {municipality === OUTSIDE_AMB && xaloc && (
        <p className={styles.small}>
          {t.xalocBefore}{" "}
          <a href={xaloc.url} target="_blank" rel="noreferrer">
            Xarxa Xaloc<span className="sr-only">{t.newTab}</span>
          </a>{" "}
          {t.xalocAfter}
        </p>
      )}
      <Options list={talkOptions(municipality, lang)} current={current} onPick={onPick} />
    </>
  );
}
