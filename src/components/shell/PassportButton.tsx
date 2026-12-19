"use client";

import { messages } from "@/lib/i18n";
import { useT } from "@/lib/lang-context";
import { useStore } from "@/lib/store";
import { useData } from "@/lib/use-data";
import Link from "../LocalLink";
import { Stamp } from "../metaphors";
import { Icon } from "../ui";
import styles from "./header.module.css";

const T = messages({
  ca: {
    passport: "Passaport",
    aria: (n: number) => `Passaport, ${n} ${n === 1 ? "segell" : "segells"}`,
    title: "El teu passaport: el que has fet, per descarregar en PDF",
    newStamp: "Segell nou al passaport",
  },
  en: {
    passport: "Passport",
    aria: (n: number) => `Passport, ${n} ${n === 1 ? "stamp" : "stamps"}`,
    title: "Your passport: what you have done, to download as a PDF",
    newStamp: "New stamp in your passport",
  },
});

/**
 * The passport in the header, with the number of stamps. A new stamp lights it up and, where
 * `tipRoom` says there is landscape under it, shows the stamp in a note below for a few seconds.
 */
export function PassportButton({ tipRoom }: { tipRoom: boolean }) {
  const t = useT(T);
  const { STAMPS } = useData();
  const { stamps, lastStamp } = useStore();
  return (
    <div className={styles.ppWrap}>
      <Link href="/passaport" className={styles.passport} data-new={lastStamp ? "1" : undefined} aria-label={t.aria(stamps.length)} title={t.title}>
        <Icon name="passport" size={17} />
        <span className={styles.ppLabel}>{t.passport}</span>
        {stamps.length > 0 && (
          <span key={stamps.length} className={`${styles.count}${lastStamp ? ` ${styles.pop}` : ""}`}>
            {stamps.length}
          </span>
        )}
      </Link>
      {lastStamp && tipRoom && (
        <div className={styles.tip} aria-hidden="true">
          <Stamp id={lastStamp} size={40} animate />
          <span>
            <b>{t.newStamp}</b>
            {STAMPS[lastStamp].label}
          </span>
        </div>
      )}
    </div>
  );
}
