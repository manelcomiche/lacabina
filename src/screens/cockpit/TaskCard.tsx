"use client";

import { CopilotMode } from "@/components/CopilotMode";
import { FlagButton } from "@/components/FlagButton";
import { Copilot, Icon } from "@/components/ui";
import type { CatalogTask, Level } from "@/lib/data";
import { iloLevel } from "@/lib/instruments";
import { useLang, useT } from "@/lib/lang-context";
import { stillYoursByLevel } from "@/lib/occupation-journey";
import type { OccupationDetail, OccupationTask } from "@/lib/occupations";
import type { AiMeta } from "@/lib/store";
import { useData } from "@/lib/use-data";
import s from "./cockpit.module.css";
import { LEVEL_ORDER } from "./readings";
import { TaskSources } from "./TaskSources";
import { T } from "./texts";

/** A level as words plus a four-step scale (colour is never the only cue). */
function LevelScale({ level }: { level: Level }) {
  return (
    <span className={s.meter} aria-hidden="true">
      {LEVEL_ORDER.map((l) => (
        <i key={l} className={l <= level ? s.on : undefined} />
      ))}
    </span>
  );
}

/** A person, for «Què continua sent teu». */
function PersonGlyph() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <circle cx="12" cy="8" r="3.6" />
      <path d="M4.8 20c.8-4 3.6-6 7.2-6s6.4 2 7.2 6" />
    </svg>
  );
}

type Props = {
  /** The task's id, for the card's anchor (the dials in the summary go to it). */
  id: string;
  /** The task's text in the page's language (taskLabel). */
  text: string;
  cat: CatalogTask | null;
  ilo: OccupationTask | null;
  detail: OccupationDetail | null;
  exp: ({ text: string } & AiMeta) | undefined;
  loading: boolean;
  canExplain: boolean;
  copilotOn: boolean;
  onExplain: () => void;
};

/**
 * One task in plain language: what AI can do there (its level, in words), what is still the
 * person's, the copilot's explanation on request, and the sources one tap away.
 */
export function TaskCard({ id, text, cat, ilo, detail, exp, loading, canExplain, copilotOn, onExplain }: Props) {
  const lang = useLang();
  const t = useT(T);
  const { LEVELS } = useData();
  const level: Level | null = cat?.level ?? (ilo ? iloLevel(ilo.score) : null);
  const score: number | null = cat?.score ?? ilo?.score ?? null;
  return (
    <li id={`tasca-${id}`} className={`task-card ${s.card}`} style={level ? ({ "--lv": LEVELS[level].color } as React.CSSProperties) : undefined}>
      <h3 tabIndex={-1}>{text}</h3>
      {level ? (
        <>
          <p className={s.level}>
            <span className={s.pill}>
              <LevelScale level={level} />
              <span>
                {LEVELS[level].name}
                <span className="sr-only">{t.levelSr(level)}</span>
              </span>
            </span>
          </p>
          <p className={s.plain}>{LEVELS[level].plain}</p>
        </>
      ) : cat ? (
        <p className={s.unread}>{t.noSource}</p>
      ) : (
        <p className={s.unread}>{t.ownTask}</p>
      )}
      {cat?.disagree && (
        <div className="turbulence">
          <Icon name="wind" size={18} />
          <span>
            <b>{t.turbulence}</b>
            {t.turbulenceText}
          </span>
        </div>
      )}
      {(cat || ilo) && (
        <div className={s.still}>
          <span className={s.stillIco}>
            <PersonGlyph />
          </span>
          {cat ? (
            <p>
              <b>{t.stillYours}</b> {cat.stillYours}
            </p>
          ) : (
            <p>
              <b>{t.stillYours}</b> {stillYoursByLevel(lang)[iloLevel(ilo!.score)]} <span className="muted">{t.bandText}</span>
            </p>
          )}
        </div>
      )}

      {exp || loading ? (
        <Copilot meta={exp ?? null} loading={loading}>
          {exp?.text}
        </Copilot>
      ) : (
        <div className="card-actions">
          <button type="button" className="btn small ghost" onClick={onExplain} disabled={!canExplain} aria-label={t.explainAria(text)}>
            <Icon name="radio" size={15} /> {t.explain}
          </button>
          <CopilotMode />
          {copilotOn && <span className="muted small">{t.explainSent}</span>}
        </div>
      )}

      {(cat || ilo) && (
        <div className="card-foot">
          <TaskSources text={text} level={level} score={score} cat={cat} ilo={ilo} detail={detail} />
          <FlagButton kind="reading" id={cat?.id ?? ilo!.id} about={t.flagAbout(text)} />
        </div>
      )}
    </li>
  );
}
