"use client";

import { useState } from "react";
import { trackPlanTakeaway } from "@/components/flight-plan";
import { Icon } from "@/components/ui";
import type { StampId } from "@/lib/data";
import { absoluteHref } from "@/lib/flight-plan";
import { useLang, useT } from "@/lib/lang-context";
import { downloadPassportPdf } from "@/lib/passport-pdf";
import { missionDone, useStore } from "@/lib/store";
import { useData } from "@/lib/use-data";
import { T } from "./texts";
import type { Passport } from "./use-passport";

/** The passport's own actions: download it as a PDF, or delete everything (asked twice). */
export function PassportActions({ p }: { p: Passport }) {
  const store = useStore();
  const { profile, log, stamps, flightPlan, wipe } = store;
  const lang = useLang();
  const t = useT(T);
  const { activityTitle, STAMPS } = useData();
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const [confirmWipe, setConfirmWipe] = useState(false);

  const pdf = async () => {
    setBusy(true);
    setFailed(false);
    const r = p.route;
    try {
      await downloadPassportPdf({
        lang,
        name: profile.name.trim(),
        headline: profile.headline,
        about: profile.about,
        aiDrafted: !!profile.meta && !profile.meta.simulated,
        licence: { name: p.licence.current.name, code: p.licence.current.code },
        minutes: p.minutes,
        competences: p.allCompetences.map((c) => c.name),
        escoRefs: p.allCompetences.filter((c) => c.escoUri).map((c) => ({ name: c.name, uri: c.escoUri! })),
        occupation: p.occupationInfo,
        tasks: p.keptLabels,
        cv: profile.cv,
        log: log.map((l) => ({ date: l.date, title: activityTitle(l.flightId), min: l.min })),
        stamps: (Object.keys(STAMPS) as StampId[]).map((id) => ({ ...STAMPS[id], earned: stamps.includes(id) })),
        route: r ? { name: r.name, gate: r.gate, missions: r.missions.map((m) => ({ text: m.text, done: missionDone(store, r, m.id) })) } : undefined,
        destination: p.destination?.label,
        plan: p.planSteps.map((s) => ({ label: s.label, title: s.option.title, detail: s.option.detail, url: absoluteHref(s.option, window.location.origin) })),
      });
      trackPlanTakeaway(flightPlan);
    } catch (e) {
      console.error(e);
      setFailed(true);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="row pp-actions">
      <button type="button" className="btn small orange" onClick={pdf} disabled={busy}>
        <Icon name="download" size={16} /> <span aria-live="polite">{busy ? t.preparing : failed ? t.pdfError : t.pdf}</span>
      </button>
      {!confirmWipe ? (
        <button type="button" className="btn small danger" onClick={() => setConfirmWipe(true)} aria-label={t.wipe}>
          <Icon name="trash" size={16} />
        </button>
      ) : (
        <button
          type="button"
          className="btn small danger"
          onClick={() => {
            wipe();
            setConfirmWipe(false);
          }}
        >
          {t.wipeSure}
        </button>
      )}
    </div>
  );
}
