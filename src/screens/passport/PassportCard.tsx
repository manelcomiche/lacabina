"use client";

import Link from "@/components/LocalLink";
import { Wings } from "@/components/metaphors";
import { Icon, PlaneGlyph } from "@/components/ui";
import { useT } from "@/lib/lang-context";
import { useStore } from "@/lib/store";
import { useData } from "@/lib/use-data";
import { AboutSection } from "./AboutSection";
import { CvLines } from "./CvLines";
import { T } from "./texts";
import { hoursMinutes, type Passport } from "./use-passport";

/** The pilot in the passport's machine-readable line: capitals, no accents, words joined by "<". */
const mrzName = (name: string) =>
  name
    .toUpperCase()
    .normalize("NFD")
    .replace(/[^A-Z ]/g, "")
    .replace(/\s+/g, "<");

/** The passport itself: the person's name and headline, licence and stamps, and the sections a CV needs. */
export function PassportCard({ p }: { p: Passport }) {
  const { profile, stamps, set } = useStore();
  const t = useT(T);
  const { STAMPS } = useData();
  const { licence, minutes } = p;
  return (
    <article className="pp">
      <div className="pp-cover">
        <p className="pp-cover-title">
          <span>LaCabina</span>
          {t.coverTitle}
        </p>
        <PlaneGlyph size={40} color="rgba(246,239,225,0.85)" />
      </div>
      <div className="pp-head">
        <div className="pp-avatar" aria-hidden="true">
          <svg width="44" height="44" viewBox="0 0 48 48">
            <path d="M8 22c3-8 29-8 32 0l-3 3H11z" fill="#1F2A44" />
            <rect x="14" y="17" width="20" height="3" fill="#D9A43C" />
            <circle cx="24" cy="30" r="9" fill="#E8C9A6" />
            <path d="M10 48c1-8 7-11 14-11s13 3 14 11z" fill="#1F2A44" />
          </svg>
        </div>
        <div className="pp-name">
          <input type="text" value={profile.name} placeholder={t.namePlaceholder} onChange={(e) => set("profile", { ...profile, name: e.target.value })} aria-label={t.nameLabel} />
          <small className="muted">{t.nameNote}</small>
        </div>
      </div>
      <p className="pp-headline">{profile.headline || <span className="muted">{t.noHeadline}</span>}</p>
      <div className="pp-stats">
        <div>
          <Wings code={licence.current.code} size={18} />
          <small>{t.licence}</small>
          <b>{licence.current.name}</b>
        </div>
        <div>
          <small>{t.hours}</small>
          <b>{hoursMinutes(minutes)}</b>
        </div>
        <div>
          <small>{t.stamps}</small>
          <b>
            {stamps.length}/{Object.keys(STAMPS).length}
          </b>
        </div>
      </div>
      {p.occupationInfo && (
        <p className="pp-route">
          <Icon name="book" size={14} /> {t.occupation} <b>{p.occupationInfo.title}</b> <span className="mono">ISCO-08 {p.occupationInfo.isco}</span>
        </p>
      )}
      {p.route && (
        <p className="pp-route">
          <Icon name="compass" size={14} /> {t.exploring} <b>{p.route.name}</b>
        </p>
      )}

      <AboutSection p={p} />

      <section className="pp-section">
        <h2>{t.competences}</h2>
        {p.allCompetences.length ? (
          <>
            <div className="skill-chips">
              {p.allCompetences.map((c) => (
                <span key={c.name} className="skill" title={c.esco}>
                  <i>✓</i>
                  {c.name}
                </span>
              ))}
            </div>
            {p.allCompetences.some((c) => c.escoUri) && (
              <details className="small no-print pp-esco-refs">
                <summary>{t.escoRefs}</summary>
                <ul>
                  {p.allCompetences
                    .filter((c) => c.escoUri)
                    .map((c) => (
                      <li key={c.escoUri}>
                        {c.name}:{" "}
                        <a href={c.escoUri!} target="_blank" rel="noopener noreferrer">
                          {c.escoUri}
                          <span className="sr-only">{t.newTab}</span>
                        </a>
                      </li>
                    ))}
                </ul>
              </details>
            )}
          </>
        ) : (
          <p className="muted small">
            {t.stampThem} <Link href="/capital">{t.passportControl}</Link>.
          </p>
        )}
      </section>

      <section className="pp-section">
        <h2>{t.experience}</h2>
        {p.kept.length ? (
          <ul className="small pp-tasks">
            {p.kept.map((x, i) => (
              <li key={x.id}>{p.keptLabels[i]}</li>
            ))}
          </ul>
        ) : (
          <p className="muted small">
            {t.checkInTasks} <Link href="/punt-de-partida">{t.checkIn}</Link>.
          </p>
        )}
      </section>

      <CvLines routeId={p.route?.id} />
      <div className="mrz" aria-hidden="true">
        P&lt;LCB&lt;{mrzName(profile.name || t.mrzName)}&lt;&lt;{licence.current.code}&lt;{String(minutes).padStart(4, "0")}MIN&lt;{stamps.length}
        {t.mrzStamps}&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;
      </div>
    </article>
  );
}
