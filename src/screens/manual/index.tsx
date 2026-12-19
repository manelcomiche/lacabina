"use client";

import Link from "@/components/LocalLink";
import { Icon, Panel, PlaneGlyph } from "@/components/ui";
import { useCopilotStatus } from "@/lib/copilot-client";
import { countWord, MAIN_MINUTES, mainSteps, optionalSteps } from "@/lib/journey";
import { useLang, useT } from "@/lib/lang-context";
import { useStore } from "@/lib/store";
import { T } from "./texts";

// «Manual de vol» (/manual): the journey, what the AI does and does not do, the copilot's state
// right now, where everything comes from and what happens to the person's data.
export default function ManualScreen() {
  const status = useCopilotStatus();
  const { loadDemo } = useStore();
  const t = useT(T);
  const lang = useLang();

  return (
    <Panel
      eyebrow={t.eyebrow}
      title={t.title}
      lede={t.lede}
      foot={
        <>
          <button type="button" className="btn ghost small" onClick={loadDemo}>
            {t.loadDemo}
          </button>
          <Link className="btn orange" href="/">
            {t.start} <PlaneGlyph size={15} />
          </Link>
        </>
      }
    >
      <h2 className="section-label">{t.journeyTitle(countWord(lang), MAIN_MINUTES)}</h2>
      <ol className="manual-steps">
        {mainSteps(lang).map((s, i) => (
          <li key={s.path}>
            <b>
              {i + 1}. {s.short}
            </b>{" "}
            <span className="muted">{t.aboutMin(s.min)}</span>
            <br />
            {s.does}
          </li>
        ))}
      </ol>
      <p className="muted small">
        {t.optional}{" "}
        {optionalSteps(lang).map((s, i) => (
          <span key={s.path}>
            {i ? " · " : ""}
            <Link href={s.path}>{s.short}</Link> ({s.time})
          </span>
        ))}
        {t.stopAnyTime}
      </p>

      <div className="can">
        <div>
          <h2>{t.doesTitle}</h2>
          <ul>
            <li>{t.does1}</li>
            <li>{t.does2}</li>
            <li>{t.does3}</li>
            <li>
              {t.does4Before}
              <Link href="/taller">{t.does4Link}</Link>
              {t.does4After}
            </li>
            <li>{t.does5}</li>
          </ul>
        </div>
        <div>
          <h2>{t.doesNotTitle}</h2>
          <ul>
            <li>{t.doesNot1}</li>
            <li>{t.doesNot2}</li>
            <li>{t.doesNot3}</li>
            <li>{t.doesNot4}</li>
          </ul>
        </div>
      </div>

      <h2 className="section-label">{t.copilotNow}</h2>
      <div className={`note manual-copilot ${status?.enabled ? "teal" : ""}`}>
        {!status ? (
          t.checking
        ) : status.enabled ? (
          <>
            <b>{t.connected}</b>
            {t.connectedText}
          </>
        ) : (
          <>
            <b>{t.demo}</b>
            {t.demoText}
          </>
        )}
      </div>

      <h2 className="section-label">{t.originTitle}</h2>
      <div className="row manual-origins">
        <span className="tag persona">{t.tagPerson}</span>
        <span className="tag font">{t.tagSource}</span>
        <span className="tag ia">{t.tagAi}</span>
      </div>
      <p className="muted small">{t.instruments}</p>

      <h2 className="section-label">{t.stampsTitle}</h2>
      <p className="muted small">{t.stamps}</p>

      <h2 className="section-label">{t.dataTitle}</h2>
      <p className="muted small">
        {t.data}
        <Link href="/privacitat">{t.privacyLink}</Link>
        {t.and}
        <Link href="/transparencia-ia">{t.aiLink}</Link>.
      </p>

      <div className="note ink">
        <Icon name="edit" size={14} /> <b>{t.changelogTitle}</b>
        {t.changelog}
      </div>
    </Panel>
  );
}
