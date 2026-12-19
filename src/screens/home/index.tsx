"use client";

import { useCallback } from "react";
import Link from "@/components/LocalLink";
import { OccupationPicker } from "@/components/OccupationPicker";
import { useShell } from "@/components/shell-context";
import { Icon, Panel, PlaneGlyph, type IconName } from "@/components/ui";
import { MAIN_MINUTES, mainSteps, nextMainFor } from "@/lib/journey";
import { useLang, useLocalRouter, useT } from "@/lib/lang-context";
import { startTasksClock, useChooseOccupation } from "@/lib/occupation-choice";
import type { OccupationSummary } from "@/lib/occupations";
import { useStore } from "@/lib/store";
import { T } from "./texts";

/** Icons of the two value lines (texts.ts, `value`): public data, and nothing leaves the device. */
const VALUE_ICONS: IconName[] = ["shield", "lock"];

// Someone arriving cold from a social post, on a phone: the title says what it means for them,
// the first thing they can do is the useful one (telling us their job), and the six steps with
// the passport at the end show where it goes (owner's testers, 16/12/2026: "què vol dir per a mi?").
// The briefing and an example journey are one tap away for whoever wants them first.
export default function HomeScreen() {
  const { stamps, log, tasks, ready, occupation, earn } = useStore();
  const { openBriefing } = useShell();
  const router = useLocalRouter();
  const choose = useChooseOccupation();
  const t = useT(T);
  const lang = useLang();
  const steps = mainSteps(lang);

  const started = ready && stamps.includes("embarcament");
  const next = started ? nextMainFor({ stamps, log }, lang) : null;
  const done = started ? steps.filter((s) => s.done({ stamps, log })).length : 0;

  // Telling us the job (or skipping it) earns the first stamp, «A bord» (`embarcament`), and its
  // "stage" count.
  const board = (o: OccupationSummary | null) => {
    earn("embarcament");
    choose(o);
    router.push("/punt-de-partida");
  };
  const onSearchFocus = useCallback(() => {
    if (ready) startTasksClock(tasks.length > 0);
  }, [ready, tasks.length]);

  return (
    <Panel
      eyebrow={t.eyebrow(MAIN_MINUTES)}
      title={t.title}
      lede={t.lede}
      className="home"
      foot={
        next ? (
          <>
            <span className="foot-note">{t.stepsDone(done, steps.length)}</span>
            <Link className="btn orange" href={next.path}>
              {t.resumeCta} {next.short} <PlaneGlyph size={15} />
            </Link>
          </>
        ) : undefined
      }
    >
      {next && (
        <div className="resume">
          <span className="resume-ico" aria-hidden="true">
            <PlaneGlyph size={18} color="#F6EFE1" />
          </span>
          <p>
            <b>{t.resumeTitle}</b> <span>{t.resumeText}</span>
          </p>
        </div>
      )}

      <div className="home-search">
        <OccupationPicker value={occupation} onChoose={board} label={t.searchLabel} lazy onFocus={onSearchFocus} />
        <button type="button" className="btn ghost small home-skip" onClick={() => board(null)}>
          {t.skip}
        </button>
      </div>

      <section className="home-journey" aria-labelledby="home-journey-h">
        <h2 id="home-journey-h">{t.journeyTitle(steps.length)}</h2>
        <ol>
          {steps.map((s, i) => (
            <li key={s.path}>
              <span className="home-journey-n" aria-hidden="true">
                {i + 1}
              </span>
              <span>
                <b>{s.short}.</b> {t.stepLine[s.path] ?? s.does}
              </span>
            </li>
          ))}
        </ol>
        <p>{t.journeyEnd}</p>
      </section>

      <h2 className="sr-only">{t.what}</h2>
      <ul className="value-list">
        {VALUE_ICONS.map((icon, i) => (
          <li key={i}>
            <span className="value-ico" aria-hidden="true">
              <Icon name={icon} size={18} />
            </span>
            <span>{t.value[i]}</span>
          </li>
        ))}
      </ul>

      <nav className="home-links" aria-label={t.before}>
        <button type="button" className="link-btn" onClick={openBriefing}>
          <Icon name="tower" size={16} /> {t.howItWorks}
        </button>
        <Link href="/lectura?demo">
          <Icon name="spark" size={16} /> {t.example}
        </Link>
        <Link href="/professionals">
          <Icon name="users" size={16} /> {t.professionals}
        </Link>
      </nav>
      <p className="home-meta">{t.age}</p>
    </Panel>
  );
}
