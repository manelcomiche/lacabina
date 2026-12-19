"use client";

import { BackLink, Icon, NextLink, Panel } from "@/components/ui";
import { nextAfterFor, prevBefore } from "@/lib/journey";
import { useLang, useT } from "@/lib/lang-context";
import { useStore } from "@/lib/store";
import { useData } from "@/lib/use-data";
import { T } from "./texts";

// First page of the routes step: a short question before the city map (/rutes).
export default function DestinationScreen() {
  const { destination, meanings, set, earn } = useStore();
  const { DESTINATIONS, MEANINGS, meaningValue } = useData();
  const t = useT(T);
  const next = nextAfterFor("/destinacio", useLang())!;
  // Meanings are saved in Catalan (the canonical value) in every language: see MEANINGS_EN in lib/data/en.ts.
  const toggleMeaning = (m: string) => set("meanings", meanings.includes(m) ? meanings.filter((x) => x !== m) : [...meanings, m]);

  return (
    <Panel
      title={t.title}
      lede={t.lede}
      foot={
        <>
          <BackLink href={prevBefore("/destinacio")} />
          <NextLink href={next.path} disabled={!destination}>
            {destination ? next.label : t.pickDestination}
          </NextLink>
        </>
      }
    >
      <div className="dest" role="group" aria-label={t.destinations}>
        {DESTINATIONS.map((d) => (
          <button
            key={d.id}
            type="button"
            className="option"
            aria-pressed={destination === d.id}
            onClick={() => {
              set("destination", d.id);
              earn("destinacio");
            }}
          >
            <Icon name={d.icon} size={22} />
            <span>{d.label}</span>
          </button>
        ))}
      </div>
      <h2 className="section-label" id="millora-h">
        {t.meaning} <span className="muted">{t.optional}</span>
      </h2>
      <div className="row" role="group" aria-labelledby="millora-h">
        {MEANINGS.map((label, i) => {
          const m = meaningValue(i);
          return (
            <button key={m} type="button" className="pill-toggle" aria-pressed={meanings.includes(m)} onClick={() => toggleMeaning(m)}>
              {label}
            </button>
          );
        })}
      </div>
      <p className="muted small dest-note">
        {t.note}
      </p>
    </Panel>
  );
}
