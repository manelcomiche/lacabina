"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { messages } from "@/lib/i18n";
import { useLang, useT } from "@/lib/lang-context";
import { loadIscoGroups, loadOccupationIndex, occupationName, searchOccupations, type IscoGroup, type OccupationSummary } from "@/lib/occupations";
import styles from "./occupation.module.css";

const T = messages({
  ca: {
    failed: "No s'ha pogut carregar la llista d'ocupacions. Pots continuar sense triar-ne cap.",
    loading: "Carregant la llista d'ocupacions…",
    tooShort: "Escriu almenys dues lletres.",
    foundOne: "1 ocupació trobada: toca-la a sota o prem Retorn.",
    found: (n: number) => `${n} ocupacions trobades: toca la teva a sota.`,
    none: "No hem trobat cap ocupació amb aquestes paraules. Prova-ho amb un altre nom.",
    label: "Cerca la teva ocupació",
    placeholder: "Per exemple: cambrera, infermer, administrativa",
    hint: "En català, castellà o anglès, en masculí o en femení. No cal que sigui el teu càrrec exacte: tria la que s'hi assembli més.",
    results: "Ocupacions trobades",
  },
  en: {
    failed: "The list of occupations could not be loaded. You can carry on without choosing one.",
    loading: "Loading the list of occupations…",
    tooShort: "Type at least two letters.",
    foundOne: "1 occupation found: tap it below or press Enter.",
    found: (n: number) => `${n} occupations found: tap yours below.`,
    none: "We found no occupation with those words. Try another name.",
    label: "Search for your occupation",
    placeholder: "For example: waiter, nurse, office administrator",
    hint: "In English, Catalan or Spanish. It does not have to be your exact job title: choose the closest one.",
    results: "Occupations found",
  },
});

// "Quina és la teva feina?": a search box over the 427 ISCO-08 occupations (lib/occupations.ts,
// index loaded on demand from our own origin) with the results as a list of buttons. A plain
// list of buttons instead of an ARIA combobox: it works the same with a keyboard, a screen
// reader or a finger, and the number of results is announced in a live region.
//
// Keyboard: Enter picks the only result, or moves to the first of several; the arrow keys move
// through the list and back to the box (a tester typed her job, pressed Enter and, with nothing
// happening, took "No la trobo").
//
// `lazy` (home page): the index (~0.5 MB) is fetched on the first focus or touch of the box, or
// after a short idle delay, so the first paint of the home page does not wait for it.
export function OccupationPicker({
  value,
  onChoose,
  label,
  lazy = false,
  onFocus,
}: {
  value: string | null;
  onChoose: (o: OccupationSummary) => void;
  label?: React.ReactNode;
  lazy?: boolean;
  onFocus?: () => void;
}) {
  const [index, setIndex] = useState<OccupationSummary[] | null>(null);
  const [groups, setGroups] = useState<Record<string, IscoGroup>>({});
  const [failed, setFailed] = useState(false);
  const [q, setQ] = useState("");
  const [want, setWant] = useState(!lazy);
  const alive = useRef(true);
  const t = useT(T);
  const lang = useLang();
  const list = useRef<HTMLUListElement>(null);
  const box = useRef<HTMLInputElement>(null);

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  useEffect(() => {
    if (want) return;
    const timer = setTimeout(() => setWant(true), 1500);
    return () => clearTimeout(timer);
  }, [want]);

  useEffect(() => {
    if (!want) return;
    Promise.all([loadOccupationIndex(), loadIscoGroups()])
      .then(([i, g]) => {
        if (!alive.current) return;
        setIndex(i);
        setGroups(g);
      })
      .catch(() => alive.current && setFailed(true));
  }, [want]);

  const focus = useCallback(() => {
    setWant(true);
    onFocus?.();
  }, [onFocus]);

  const results = useMemo(() => (index && q.trim().length >= 2 ? searchOccupations(index, q, 8) : []), [index, q]);
  const status = !index
    ? failed
      ? t.failed
      : want && q.trim().length >= 2
        ? t.loading
        : t.tooShort
    : q.trim().length < 2
      ? t.tooShort
      : results.length === 1
        ? t.foundOne
        : results.length
          ? t.found(results.length)
          : t.none;

  const resultButtons = () => [...(list.current?.querySelectorAll<HTMLButtonElement>("button") ?? [])];
  const onBoxKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!results.length || (e.key !== "Enter" && e.key !== "ArrowDown")) return;
    e.preventDefault();
    if (e.key === "Enter" && results.length === 1) onChoose(results[0]);
    else resultButtons()[0]?.focus();
  };
  const onListKey = (e: React.KeyboardEvent<HTMLUListElement>) => {
    const buttons = resultButtons();
    const i = buttons.indexOf(document.activeElement as HTMLButtonElement);
    if (i < 0) return;
    if (e.key === "ArrowDown") buttons[Math.min(i + 1, buttons.length - 1)].focus();
    else if (e.key === "ArrowUp") (i === 0 ? box.current : buttons[i - 1])?.focus();
    else if (e.key === "Escape") box.current?.focus();
    else return;
    e.preventDefault();
  };

  return (
    <div>
      <div className={styles.search}>
        <label htmlFor="ocupacio">{label ?? t.label}</label>
        <input
          id="ocupacio"
          ref={box}
          type="search"
          autoComplete="off"
          enterKeyHint="search"
          value={q}
          placeholder={t.placeholder}
          aria-describedby="ocupacio-ajuda ocupacio-estat"
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={onBoxKey}
          onFocus={focus}
          onPointerDown={focus}
        />
        <p id="ocupacio-ajuda" className={styles.hint}>
          {t.hint}
        </p>
        <p id="ocupacio-estat" className={`${styles.hint} ${results.length ? styles.found : ""}`} role="status" aria-live="polite">
          {status}
        </p>
      </div>
      {results.length > 0 && (
        <ul ref={list} className={styles.results} aria-label={t.results} onKeyDown={onListKey}>
          {results.map((o) => (
            <li key={o.code}>
              <button type="button" className={styles.result} aria-pressed={value === o.code} onClick={() => onChoose(o)}>
                <b>{occupationName(o, lang)}</b>
                <span className={styles.code}>ISCO {o.code}</span>
                <small>{groups[o.subMajor]?.[lang] ?? groups[o.major]?.[lang] ?? ""}</small>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
