"use client";

import { useEffect, useRef } from "react";
import { messages } from "@/lib/i18n";
import { countWord, MAIN_MINUTES, mainSteps } from "@/lib/journey";
import { useLang, useT } from "@/lib/lang-context";
import { STORAGE_KEYS } from "@/lib/storage";
import Link from "./LocalLink";
import { Icon, PlaneGlyph, type IconName } from "./ui";

/**
 * Set once the briefing has been seen or skipped. Only a flag, kept in this browser. Nothing reads
 * it back since the briefing stopped opening by itself; the privacy impact assessment lists it and
 * scripts/a11y-check.mjs checks that closing the briefing sets it.
 */
export function markBriefingSeen() {
  try {
    localStorage.setItem(STORAGE_KEYS.briefingSeen, "1");
  } catch {}
}

type Role = { icon: IconName; who: string; text: string };

const T = messages({
  ca: {
    roles: [
      { icon: "book", who: "Dades públiques", text: "donen les lectures, amb font i data (OIT, Eloundou et al., ESCO)." },
      { icon: "radio", who: "El copilot (IA)", text: "proposa, explica i redacta. Pot equivocar-se i no calcula cap xifra." },
      { icon: "check", who: "Tu", text: "corregeixes, valides i decideixes. Sense notes ni rànquings." },
    ] as Role[],
    kicker: "Com funciona",
    close: "Tanca",
    title: (count: string, min: number) => `${count[0].toUpperCase() + count.slice(1)} passos, uns ${min} minuts`,
    lede: "Pots parar quan vulguis: el que facis es queda en aquest dispositiu i pots continuar un altre dia.",
    min: " min",
    minutes: " minuts",
    more: "Després (opcional): més exercicis i el taller de pilotatge.",
    privacy: "Sense comptes ni registre. Res no surt del dispositiu sense que ho decideixis.",
    privacyLink: "Privacitat",
    done: "Entesos, comencem",
  },
  en: {
    roles: [
      { icon: "book", who: "Public data", text: "gives the readings, with source and date (ILO, Eloundou et al., ESCO)." },
      { icon: "radio", who: "The copilot (AI)", text: "suggests, explains and drafts. It can get things wrong and does not calculate any figure." },
      { icon: "check", who: "You", text: "correct, approve and decide. No marks or rankings." },
    ],
    kicker: "How it works",
    close: "Close",
    title: (count: string, min: number) => `${count[0].toUpperCase() + count.slice(1)} steps, about ${min} minutes`,
    lede: "You can stop whenever you like: what you do stays on this device and you can carry on another day.",
    min: " min",
    minutes: " minutes",
    more: "Afterwards (optional): more exercises and the piloting workshop.",
    privacy: "No accounts and no sign-up. Nothing leaves your device unless you decide.",
    privacyLink: "Privacy",
    done: "Got it, let's start",
  },
});

/**
 * "Com funciona": optional, one screen, opened from the home page, the menu or `?briefing`.
 * Native <dialog> gives the focus trap, Escape and the inert background.
 */
export function FlightBriefing({ open, onClose }: { open: boolean; onClose: (how: "done" | "skip") => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const head = useRef<HTMLHeadingElement>(null);
  const t = useT(T);
  const lang = useLang();
  const steps = mainSteps(lang);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) {
      d.showModal();
      head.current?.focus({ preventScroll: true });
    } else if (!open && d.open) d.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      className="fb-dialog"
      aria-labelledby="fb-title"
      aria-describedby="fb-lede"
      onKeyDown={(e) => {
        // A modal dialog lets Tab leave for the browser's own controls; keep the cycle inside it.
        if (e.key !== "Tab") return;
        const els = [...e.currentTarget.querySelectorAll<HTMLElement>("a[href], button:not([disabled]), [tabindex='0']")];
        if (!els.length) return;
        const first = els[0];
        const lastEl = els[els.length - 1];
        const active = document.activeElement;
        if (e.shiftKey && (active === first || !e.currentTarget.contains(active))) {
          e.preventDefault();
          lastEl.focus();
        } else if (!e.shiftKey && active === lastEl) {
          e.preventDefault();
          first.focus();
        }
      }}
      onCancel={(e) => {
        // Escape: close through React state so the shell can save the flag and restore focus.
        e.preventDefault();
        onClose("skip");
      }}
    >
      <div className="fb-top">
        <p className="fb-kicker">
          <PlaneGlyph size={14} /> {t.kicker}
        </p>
        <button type="button" className="fb-close" onClick={() => onClose("skip")} aria-label={t.close}>
          <Icon name="x" size={16} />
        </button>
      </div>

      {/* Focusable so it can be scrolled with the keyboard when it does not fit (large text, small screens). */}
      <div className="fb-content" tabIndex={0} role="region" aria-labelledby="fb-title">
        <h2 id="fb-title" ref={head} tabIndex={-1}>
          {t.title(countWord(lang), MAIN_MINUTES)}
        </h2>
        <p id="fb-lede" className="fb-lede">
          {t.lede}
        </p>
        <ol className="fb-plan">
          {steps.map((s, i) => (
            <li key={s.path}>
              <span className="fb-plan-n" aria-hidden="true">
                {i + 1}
              </span>
              <span>
                <b>{s.short}</b>
                <small>{s.does}</small>
              </span>
              <span className="fb-plan-min">
                {s.min}
                <span aria-hidden="true">{t.min}</span>
                <span className="sr-only">{t.minutes}</span>
              </span>
            </li>
          ))}
        </ol>
        <p className="fb-more">{t.more}</p>
        <ul className="fb-items">
          {t.roles.map((r) => (
            <li key={r.who}>
              <span className="fb-ico" aria-hidden="true">
                <Icon name={r.icon} size={18} />
              </span>
              <span>
                <b>{r.who}</b> {r.text}
              </span>
            </li>
          ))}
        </ul>
        <p className="fb-privacy">
          <Icon name="lock" size={15} /> {t.privacy} <Link href="/privacitat">{t.privacyLink}</Link>
        </p>
      </div>

      <div className="fb-foot">
        <button type="button" className="btn orange fb-done" onClick={() => onClose("done")}>
          {t.done} <PlaneGlyph size={15} />
        </button>
      </div>
    </dialog>
  );
}
