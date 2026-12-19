"use client";

import { useState } from "react";
import { drawMail, securityInstruction, type Segment } from "@/lib/games";
import { useLang, useT } from "@/lib/lang-context";
import { Icon } from "../ui";
import styles from "./games.module.css";
import { T } from "./texts";

/** "Control de seguretat": mark the data in an email that should not go to an AI, then see the safe version. */
export function SecurityGame({ onFinish }: { onFinish: () => void }) {
  const t = useT(T);
  const lang = useLang();
  const [mail, setMail] = useState(() => drawMail(Math.random, lang));
  const [picked, setPicked] = useState<Set<number>>(new Set());
  const [checked, setChecked] = useState(false);
  const segs = mail.segments;
  const another = () => {
    setMail(drawMail(Math.random, lang));
    setPicked(new Set());
    setChecked(false);
  };

  const flip = (i: number) => {
    if (checked) return;
    const n = new Set(picked);
    if (n.has(i)) n.delete(i);
    else n.add(i);
    setPicked(n);
  };

  const safe = segs.map((s) => (typeof s === "string" ? s : s.sensitive ? (s.tag ?? "[…]") : s.text)).join("");

  return (
    <div className="game">
      <p className={`small ${styles.intro}`}>
        {mail.goal} {t.beforeCopy} <b>{securityInstruction(lang)}</b>
      </p>
      <div className="mail" role="group" aria-label={t.mailFrom(mail.from)}>
        <div className="mail-head">
          <span>
            {t.from} {mail.from}
          </span>
          <span>
            {t.subject} {mail.subject}
          </span>
        </div>
        <p>
          {segs.map((s: Segment, i) => {
            if (typeof s === "string") return <span key={i}>{s}</span>;
            const on = picked.has(i);
            let cls = on ? "seg on" : "seg";
            if (checked) cls = s.sensitive ? (on ? "seg ok" : "seg miss") : on ? "seg extra" : "seg";
            return (
              <button key={i} type="button" className={cls} onClick={() => flip(i)} aria-pressed={on}>
                {s.text}
              </button>
            );
          })}
        </p>
      </div>
      {!checked ? (
        <button type="button" className={`btn small ${styles.actions}`} onClick={() => setChecked(true)}>
          <Icon name="shield" size={15} /> {t.check(picked.size)}
        </button>
      ) : (
        <div className="fade-in">
          <ul className="why-list">
            {segs.map((s, i) =>
              typeof s === "string" || (!s.sensitive && !picked.has(i)) ? null : (
                <li key={i} className={s.sensitive ? (picked.has(i) ? "ok" : "miss") : "extra"}>
                  <b>{s.text}</b> — {s.sensitive ? (picked.has(i) ? t.spotted : t.missed) : t.canStay}
                  {s.why}
                </li>
              ),
            )}
          </ul>
          <p className="section-label">{t.safeVersion}</p>
          <div className="mail safe">
            <p>
              {safe.split(/(\[[^\]]+\])/).map((p, i) =>
                /^\[[^\]]+\]$/.test(p) ? (
                  <mark key={i}>{p}</mark>
                ) : (
                  <span key={i}>{p}</span>
                ),
              )}
            </p>
          </div>
          <div className="tip">
            <Icon name="spark" size={18} />
            <span>{mail.tip}</span>
          </div>
          <div className={`row ${styles.actions}`}>
            <button type="button" className="btn small ghost" onClick={another}>
              {t.anotherMail}
            </button>
            <button type="button" className="btn small orange" onClick={onFinish}>
              {t.done}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
