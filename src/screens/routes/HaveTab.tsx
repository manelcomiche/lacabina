"use client";

import { useState } from "react";
import styles from "@/components/occupation.module.css";
import { fmtNum } from "@/lib/i18n";
import { sourceName, SOURCES } from "@/lib/instruments";
import { useLang, useT } from "@/lib/lang-context";
import { capFirst, type compareSkills } from "@/lib/occupation-routes";
import { categoryName, skillLabel, type OccupationDetail } from "@/lib/occupations";
import { useStore } from "@/lib/store";
import { useData } from "@/lib/use-data";
import type { BoardRoute } from "./board-routes";
import s from "./routes.module.css";
import { T } from "./texts";

const SHOW = 10;

/** ESCO skills with their label (Catalan, or the official Spanish one marked; English: ESCO's own), the first ones and the rest on demand. */
function SkillList({ skills, mark }: { skills: OccupationDetail["escoSkills"]; mark: (uri: string) => string }) {
  const [all, setAll] = useState(false);
  const lang = useLang();
  const t = useT(T);
  if (!skills.length) return <p className="muted small">{t.none}</p>;
  return (
    <>
      <ul>
        {(all ? skills : skills.slice(0, SHOW)).map((sk) => {
          const l = skillLabel(sk, lang);
          return (
            <li key={sk.uri}>
              <span aria-hidden="true">{mark(sk.uri)}</span>
              {capFirst(l.label)}
              {lang === "ca" && l.official && <span className={styles.official}>{t.officialEs}</span>}
            </li>
          );
        })}
      </ul>
      {skills.length > SHOW && (
        <button type="button" className={styles.linkBtn} aria-expanded={all} onClick={() => setAll(!all)}>
          {all ? t.less : t.all(skills.length)}
        </button>
      )}
    </>
  );
}

/** A hand-made route of ISCO 4110: the competences the person already carries and what to practise. */
function HandMade({ route }: { route: NonNullable<BoardRoute["hand"]> }) {
  const { confirmed } = useStore();
  const t = useT(T);
  const { COMPETENCES, routeExposure } = useData();
  return (
    <>
      <div className="have-need">
        <div className="have">
          <b>{t.onBoard}</b>
          <ul>
            {route.have.map((h) => (
              <li key={h}>
                <span aria-hidden="true">{confirmed.includes(h) ? "✓" : "·"}</span>
                {COMPETENCES[h].name}
              </li>
            ))}
          </ul>
        </div>
        <div className="need">
          <b>{t.toPractise}</b>
          <ul>
            {route.need.map((n) => (
              <li key={n}>
                <span aria-hidden="true">+</span>
                {n}
              </li>
            ))}
          </ul>
        </div>
      </div>
      <p className={`small ${s.market}`}>
        <b>{t.market(route.isco)}</b> {routeExposure(route.ilo)} {route.market}
      </p>
    </>
  );
}

type Props = {
  r: BoardRoute;
  /** The essential skills both occupations share and the ones the destination adds (null while it loads). */
  cmp: ReturnType<typeof compareSkills> | null;
  /** ESCO URIs of the skills the person stamped on /capital. */
  sealed: Set<string>;
  /** How many essential skills the person's occupation has (0 when ESCO marks none). */
  essential: number;
};

/** An automatic route: the essential ESCO skills both occupations share and the ones the destination adds. */
function Automatic({ r, cmp, sealed, essential }: Props) {
  const lang = useLang();
  const t = useT(T);
  const auto = r.auto!;
  return (
    <>
      <p className={`small ${s.shares}`}>
        <b>{r.name}</b>
        {t.sharesA}
        {auto.code}
        {t.sharesB}
        <b>{auto.shared}</b>
        {t.sharesC}
        {essential ? t.ofYours(essential) : ""}.
      </p>
      {!cmp ? (
        <p className="muted small" role="status">
          {t.loadingSkills}
        </p>
      ) : (
        <div className="have-need">
          <div className="have">
            <b>{t.onBoard}</b>
            <SkillList skills={cmp.shared} mark={(u) => (sealed.has(u) ? "✓" : "·")} />
            <p className={`muted small ${s.sealedNote}`}>{t.sealedNote}</p>
          </div>
          <div className="need">
            <b>{t.toPractise}</b>
            <SkillList skills={cmp.missing} mark={() => "+"} />
          </div>
        </div>
      )}
      <p className={`small ${s.market}`}>
        <b>{t.marketAuto(auto.code)}</b>{" "}
        {t.marketAutoText(sourceName("ilo", lang), SOURCES.ilo.year, fmtNum(auto.summary.mean, lang), categoryName(auto.summary, lang))}
      </p>
    </>
  );
}

/** «Què portes»: what the person already carries towards the route and what they would need. */
export function HaveTab(props: Props) {
  const { r } = props;
  if (r.hand) return <HandMade route={r.hand} />;
  if (r.auto) return <Automatic {...props} />;
  return null;
}
