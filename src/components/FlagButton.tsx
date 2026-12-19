"use client";

// "Això no em quadra": a discreet button next to a task, a reading, a skill or a route. The
// person picks a reason from a closed list (no free text) and we count the element's public ID
// and the reason (lib/metrics-events.ts), so the owner can review translations and routes.
// Each element can be flagged once per device. Only shown while counting is on: with the
// opt-out, Do Not Track, ?demo or in development there is nothing to send.

import { useEffect, useId, useRef, useState } from "react";
import { isFlagged, sendFlag, useCounting } from "@/lib/metrics";
import { FLAG_REASONS, type FlagKind, type FlagReason } from "@/lib/metrics-events";
import { messages } from "@/lib/i18n";
import { useT } from "@/lib/lang-context";
import styles from "./FlagButton.module.css";

const T = messages({
  ca: {
    reasons: {
      task: { traduccio: "La traducció és estranya", "no-feina": "No és la meva feina", "no-entenc": "No s'entén què vol dir" },
      reading: { lectura: "La lectura no em sembla bé", traduccio: "La traducció és estranya", "no-entenc": "No entenc què vol dir" },
      skill: { traduccio: "La traducció és estranya", "no-feina": "No té res a veure amb la meva feina", "no-entenc": "No s'entén què vol dir" },
      route: { sentit: "Aquesta ruta no té sentit per a mi", competencies: "Les competències que compara no quadren", nom: "El nom de l'ocupació és estrany" },
    } as { [K in FlagKind]: Record<FlagReason<K>, string> },
    thanks: "Gràcies: ens ajuda a revisar les dades. No hem guardat res teu.",
    trigger: "Això no em quadra",
    question: "Què no et quadra?",
    cancel: "Cancel·la",
    done: "Ja ho has assenyalat. Gràcies.",
  },
  en: {
    // The values sent ("traduccio", "no-feina"…) stay the same in every language: only the labels change.
    reasons: {
      task: { traduccio: "The wording is odd", "no-feina": "This is not my job", "no-entenc": "It is not clear what it means" },
      reading: { lectura: "The reading does not look right to me", traduccio: "The wording is odd", "no-entenc": "I do not understand what it means" },
      skill: { traduccio: "The wording is odd", "no-feina": "It has nothing to do with my job", "no-entenc": "It is not clear what it means" },
      route: { sentit: "This route makes no sense for me", competencies: "The skills it compares do not fit", nom: "The occupation's name is odd" },
    },
    thanks: "Thank you: this helps us review the data. We have not saved anything of yours.",
    trigger: "This doesn't look right",
    question: "What doesn't look right?",
    cancel: "Cancel",
    done: "You have already flagged this. Thank you.",
  },
});

/** Class for a wrapper that puts the flag under a card (the skills of /capital). */
export const flagCardClass = styles.card;

type Props<K extends FlagKind> = {
  kind: K;
  /** Public ID of the element: ILO task "5131-3", ESCO skill UUID, route "8332>5419", or a 4110 catalogue ID. */
  id: string;
  /** What is being flagged, for screen readers, in the page language ("la tasca «…»" / "the task “…”"). */
  about: string;
};

export function FlagButton<K extends FlagKind>({ kind, id, about }: Props<K>) {
  const counting = useCounting();
  const t = useT(T);
  const [state, setState] = useState<"idle" | "open" | "sent">("idle");
  const uid = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const first = useRef<HTMLButtonElement>(null);
  const status = useRef<HTMLParagraphElement>(null);

  // A new element in the same place (another route chosen on /rutes) starts again.
  const [element, setElement] = useState(`${kind}:${id}`);
  if (element !== `${kind}:${id}`) {
    setElement(`${kind}:${id}`);
    setState("idle");
  }
  // Flagged before, on this device: known in the render where the button would first appear, so
  // the button never comes back, not even for the moment an effect would take to hide it.
  const done = counting && state !== "sent" && isFlagged(kind, id);
  useEffect(() => {
    if (state === "open") first.current?.focus();
    if (state === "sent") status.current?.focus();
  }, [state]);

  if (!counting) return null;

  const choose = (reason: FlagReason<K>) => {
    sendFlag(kind, id, reason);
    setState("sent");
  };
  const close = () => {
    setState("idle");
    requestAnimationFrame(() => trigger.current?.focus());
  };

  return (
    <div className={styles.root} data-state={done ? "done" : state}>
      {!done && (state === "idle" || state === "open") && (
        <button
          ref={trigger}
          type="button"
          className={styles.trigger}
          aria-expanded={state === "open"}
          aria-controls={`${uid}-why`}
          aria-label={`${t.trigger}: ${about}`}
          onClick={() => (state === "open" ? close() : setState("open"))}
        >
          <span aria-hidden="true">⚑</span> {t.trigger}
        </button>
      )}
      {state === "open" && (
        <div id={`${uid}-why`} className={styles.panel} role="group" aria-labelledby={`${uid}-q`} onKeyDown={(e) => e.key === "Escape" && close()}>
          <p id={`${uid}-q`} className={styles.question}>
            {t.question}
          </p>
          <div className={styles.reasons}>
            {(FLAG_REASONS[kind] as readonly FlagReason<K>[]).map((r, i) => (
              <button key={r} ref={i === 0 ? first : undefined} type="button" className={styles.reason} onClick={() => choose(r)}>
                {t.reasons[kind][r]}
              </button>
            ))}
            <button type="button" className={styles.cancel} onClick={close}>
              {t.cancel}
            </button>
          </div>
        </div>
      )}
      <p ref={status} className={styles.status} role="status" tabIndex={-1}>
        {state === "sent" ? t.thanks : done ? t.done : ""}
      </p>
    </div>
  );
}
