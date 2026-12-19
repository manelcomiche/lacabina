"use client";

import { messages } from "@/lib/i18n";
import { stepLabel, type JourneyProgress } from "@/lib/journey";
import { useT } from "@/lib/lang-context";
import Link from "../LocalLink";
import { Logo } from "../ui";
import { FlightStrip } from "./FlightStrip";
import styles from "./header.module.css";
import { PassportButton } from "./PassportButton";

const T = messages({
  ca: { home: "LaCabina beta, inici" },
  en: { home: "LaCabina beta, home" },
});

/**
 * One bar: the logo, the flight path of the journey (nothing outside it), the passport and the
 * menu. On a page outside the journey the flight path gives way to an empty spacer.
 */
export function Header({ path, progress, tipRoom, menu }: { path: string; progress: JourneyProgress; tipRoom: boolean; menu: React.ReactNode }) {
  const t = useT(T);
  const onStage = !!stepLabel(path);
  return (
    <header className={`topbar ${styles.bar}`}>
      <Link href="/" className={styles.brand} aria-label={t.home} data-solo={onStage ? undefined : "1"}>
        <Logo size={32} />
        <span className={styles.word}>LaCabina</span>
        <span className={styles.beta}>beta</span>
      </Link>
      {onStage ? <FlightStrip path={path} progress={progress} /> : <div className={styles.spacer} />}
      <div className={styles.actions}>
        <PassportButton tipRoom={tipRoom} />
        {menu}
      </div>
    </header>
  );
}
