"use client";

import { useEffect } from "react";
import { useCopilotStatus } from "@/lib/copilot-client";
import { messages } from "@/lib/i18n";
import { MAIN_MINUTES, mainIndex, mainSteps, optionalSteps, type JourneyProgress } from "@/lib/journey";
import { useLang, useT } from "@/lib/lang-context";
import { useStore } from "@/lib/store";
import Link from "../LocalLink";
import { CITILAB_URL, infoLinks, legalLinks } from "../SiteCredit";
import { Icon, ShareButton } from "../ui";
import styles from "./header.module.css";
import { LanguageSwitch } from "./LanguageSwitch";

const T = messages({
  ca: {
    menu: "Menú i preferències",
    copilotChecking: "Copilot IA: comprovant…",
    copilotLive: "Copilot IA: connectat",
    copilotDemo: "Copilot IA: mode demostració",
    copilotWait: "Un moment.",
    copilotLiveText: "Models d'IA allotjats a la UE. Pot equivocar-se: revisa el que proposa.",
    copilotDemoText: "Respostes preparades, sense cap model: res no surt d'aquest dispositiu.",
    howItWorks: "Com funciona",
    prefs: "Preferències",
    largeText: "Text gran",
    motion: "Animació",
    threeD: "Escenes 3D",
    language: "Llengua",
    languageNote: "El recorregut que has fet es manté en canviar de llengua.",
    journey: (min: number) => `El recorregut · uns ${min} minuts`,
    journeyNav: "Etapes del recorregut",
    done: " (fet)",
    optional: "Opcional",
    briefing: "Com funciona (1 minut)",
    yourData: "Les teves dades",
    demo: "Carrega un recorregut d'exemple",
    export: "Exporta les meves dades (JSON)",
    newTab: " (s'obre en una pestanya nova)",
  },
  en: {
    menu: "Menu and preferences",
    copilotChecking: "AI copilot: checking…",
    copilotLive: "AI copilot: connected",
    copilotDemo: "AI copilot: demo mode",
    copilotWait: "One moment.",
    copilotLiveText: "AI models hosted in the EU. It can make mistakes: check what it suggests.",
    copilotDemoText: "Prepared answers, no model: nothing leaves this device.",
    howItWorks: "How it works",
    prefs: "Preferences",
    largeText: "Large text",
    motion: "Animation",
    threeD: "3D scenes",
    language: "Language",
    languageNote: "Your journey so far is kept when you switch language.",
    journey: (min: number) => `The journey · about ${min} minutes`,
    journeyNav: "Journey stages",
    done: " (done)",
    optional: "Optional",
    briefing: "How it works (1 minute)",
    yourData: "Your data",
    demo: "Load a sample journey",
    export: "Export my data (JSON)",
    newTab: " (opens in a new tab)",
  },
});

/**
 * The menu button and what it opens: the copilot's status, the preferences, the language, the
 * stages of the journey, the pages about LaCabina, the person's data and the legal links. A
 * disclosure, not an ARIA menu: it holds switches and links, reached with Tab. A click outside,
 * Escape or tabbing out closes it. The shell owns `open` and the two refs, so opening the briefing
 * from inside the menu can close it and send the focus back to the button.
 */
export function Menu({
  open,
  onOpenChange,
  wrapRef,
  buttonRef,
  path,
  progress,
  onBriefing,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  wrapRef: React.RefObject<HTMLDivElement | null>;
  buttonRef: React.RefObject<HTMLButtonElement | null>;
  /** The page's Catalan path. */
  path: string;
  progress: JourneyProgress;
  onBriefing: () => void;
}) {
  const t = useT(T);
  const lang = useLang();
  const { set, motion, threeD, largeText, loadDemo, exportJson } = useStore();
  const status = useCopilotStatus();
  const idx = mainIndex(path);
  const close = () => onOpenChange(false);

  useEffect(() => {
    if (!open) return;
    const outside = (e: MouseEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) onOpenChange(false);
    };
    const key = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      onOpenChange(false);
      buttonRef.current?.focus();
    };
    // Tabbing out of the menu closes it, so it never hides content under it.
    const blur = (e: FocusEvent) => {
      if (e.relatedTarget && !wrapRef.current?.contains(e.relatedTarget as Node)) onOpenChange(false);
    };
    const wrap = wrapRef.current;
    document.addEventListener("mousedown", outside);
    document.addEventListener("keydown", key);
    wrap?.addEventListener("focusout", blur);
    return () => {
      document.removeEventListener("mousedown", outside);
      document.removeEventListener("keydown", key);
      wrap?.removeEventListener("focusout", blur);
    };
  }, [open, onOpenChange, wrapRef, buttonRef]);

  return (
    <div className="menu-wrap" ref={wrapRef}>
      <button
        ref={buttonRef}
        type="button"
        className={styles.menuBtn}
        aria-expanded={open}
        aria-controls="preferencies"
        aria-label={t.menu}
        title={t.menu}
        onClick={() => onOpenChange(!open)}
      >
        <Icon name="menu" size={18} />
      </button>
      {open && (
        <div className="menu" id="preferencies" role="group" aria-label={t.menu}>
          {/* The copilot's status: what it is and where it runs. */}
          <Link className={`menu-item ${styles.copilot}`} href="/manual" onClick={close}>
            <span className={styles.state} data-live={!status ? "?" : status.enabled ? "1" : "0"} aria-hidden="true" />
            <span>
              <b>{!status ? t.copilotChecking : status.enabled ? t.copilotLive : t.copilotDemo}</b>
              <small>
                {!status ? t.copilotWait : status.enabled ? t.copilotLiveText : t.copilotDemoText}{" "}
                <span className={styles.more}>{t.howItWorks}</span>
              </small>
            </span>
          </Link>
          <div className="menu-sep" />
          <p className="menu-head">{t.prefs}</p>
          <label className="switch-row">
            <span>{t.largeText}</span>
            <input type="checkbox" checked={largeText} onChange={(e) => set("largeText", e.target.checked)} />
          </label>
          <label className="switch-row">
            <span>{t.motion}</span>
            <input type="checkbox" checked={motion} onChange={(e) => set("motion", e.target.checked)} />
          </label>
          <label className="switch-row">
            <span>{t.threeD}</span>
            <input type="checkbox" checked={threeD} onChange={(e) => set("threeD", e.target.checked)} />
          </label>
          <LanguageSwitch path={path} current={lang} label={t.language} note={t.languageNote} />
          <div className="menu-sep" />
          <p className="menu-head">{t.journey(MAIN_MINUTES)}</p>
          <nav aria-label={t.journeyNav}>
            {mainSteps(lang).map((s, i) => (
              <Link
                key={s.path}
                className="menu-item menu-step"
                href={s.path}
                // A step can span two pages (Rutes: /destinacio and /rutes): both mark it.
                aria-current={i === idx ? (s.path === path ? "page" : "step") : undefined}
                onClick={close}
              >
                <span className={`menu-n${s.done(progress) ? " done" : ""}`} aria-hidden="true">
                  {s.done(progress) ? "✓" : i + 1}
                </span>
                {s.short}
                {s.done(progress) && <span className="sr-only">{t.done}</span>}
              </Link>
            ))}
            <p className="menu-sub">{t.optional}</p>
            {optionalSteps(lang).map((s) => (
              <Link
                key={s.path}
                className="menu-item menu-step"
                href={s.path}
                onClick={() => {
                  close();
                  // Same page, new query: /vol listens and opens its exercises.
                  if (s.path === "/vol?exercicis" && path === "/vol") window.dispatchEvent(new Event("lacabina:exercicis"));
                }}
              >
                <span className={`menu-n opt${s.done(progress) ? " done" : ""}`} aria-hidden="true">
                  {s.done(progress) ? "✓" : "+"}
                </span>
                {s.short} <small>{s.time}</small>
                {s.done(progress) && <span className="sr-only">{t.done}</span>}
              </Link>
            ))}
          </nav>
          <div className="menu-sep" />
          <p className="menu-head">LaCabina</p>
          <button type="button" className="menu-item" onClick={onBriefing}>
            <Icon name="tower" size={15} />{` ${t.briefing}`}
          </button>
          {infoLinks(lang).map((l) => (
            <Link key={l.href} className="menu-item" href={l.href} prefetch={l.prefetch} onClick={close}>
              <Icon name={l.icon} size={15} /> {l.label}
            </Link>
          ))}
          <ShareButton className="menu-item" />
          <div className="menu-sep" />
          <p className="menu-head">{t.yourData}</p>
          <button
            type="button"
            className="menu-item"
            onClick={() => {
              loadDemo();
              close();
            }}
          >
            <Icon name="spark" size={15} />{` ${t.demo}`}
          </button>
          <button
            type="button"
            className="menu-item"
            onClick={() => {
              exportJson();
              close();
            }}
          >
            <Icon name="download" size={15} />{` ${t.export}`}
          </button>
          <div className="menu-sep" />
          <div className="menu-legal">
            {legalLinks(lang).map((l) => (
              <Link key={l.href} href={l.href} onClick={close}>
                {l.label}
              </Link>
            ))}
            <a href={CITILAB_URL} target="_blank" rel="noopener noreferrer">
              Citilab<span className="sr-only">{t.newTab}</span>
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
