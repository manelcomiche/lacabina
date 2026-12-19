"use client";

import { useEffect, useId, useState } from "react";
import { downloadFile, fileId } from "@/lib/files";
import { REMINDERS, planIcs, reminderDate, reminderLabels, resolvePlan, type FlightPlan, type Reminder } from "@/lib/flight-plan";
import { useLang, useT } from "@/lib/lang-context";
import { journeyDone, markDone, track } from "@/lib/metrics";
import { Icon } from "../ui";
import styles from "./FlightPlan.module.css";
import { trackPlanTakeaway } from "./takeaway";
import { T } from "./texts";

const DATE_LOCALE = { ca: "ca-ES", en: "en-GB" } as const;

/** A calendar reminder (.ics) to come back to the plan, built on the device; the person picks when. */
export function ReminderBox({ plan, isco }: { plan: FlightPlan; isco: string }) {
  const t = useT(T);
  const lang = useLang();
  const ids = useId();
  const [when, setWhen] = useState<Reminder>("2s");
  const [saved, setSaved] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const [today, setToday] = useState<Date | null>(null);
  // The date depends on the device clock: read it after mounting so server and client render agree.
  useEffect(() => setToday(new Date()), []);
  const steps = resolvePlan(plan, isco, lang);
  const locale = DATE_LOCALE[lang];
  const fmt = (d: Date) => d.toLocaleDateString(locale, { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  const day = (w: Reminder) => (today ? reminderDate(today, w) : null);
  const labels = reminderLabels(lang);

  const download = () => {
    setFailed(false);
    try {
      const now = new Date();
      const text = planIcs(
        steps,
        {
          day: reminderDate(now, when),
          now,
          origin: window.location.origin,
          uid: fileId(),
        },
        lang,
      );
      const name = t.fileName;
      downloadFile(name, text, "text/calendar;charset=utf-8");
      setSaved(name);
      trackPlanTakeaway(plan);
      if (!journeyDone("plan_ics")) {
        track("plan_ics", when);
        markDone("plan_ics");
      }
    } catch (e) {
      console.error(e);
      setFailed(true);
    }
  };

  return (
    <div className={styles.reminder}>
      <fieldset>
        <legend id={`${ids}-l`}>{t.reminderLegend}</legend>
        <div className={styles.when}>
          {REMINDERS.map((w) => {
            const d = day(w);
            return (
              <label key={w}>
                <input type="radio" name={`${ids}-when`} value={w} checked={when === w} onChange={() => setWhen(w)} />
                {labels[w]}
                {d ? <span className="muted"> ({d.toLocaleDateString(locale, { day: "numeric", month: "numeric" })})</span> : null}
              </label>
            );
          })}
        </div>
      </fieldset>
      <div className={`row ${styles.download}`}>
        <button type="button" className="btn small" onClick={download} disabled={!steps.length}>
          <Icon name="download" size={15} /> {t.download}
        </button>
        <span className="muted small" aria-live="polite">
          {failed ? t.failed : saved ? `${t.saved(saved)}${today ? ` · ${fmt(reminderDate(today, when))}` : ""}` : !steps.length ? t.pickOne : ""}
        </span>
      </div>
      <p className={`${styles.small} muted`}>{t.fileNote}</p>
    </div>
  );
}
