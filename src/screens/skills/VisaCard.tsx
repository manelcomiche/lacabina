"use client";

import type { ReactNode } from "react";
import { FlagButton, flagCardClass } from "@/components/FlagButton";
import { Stamp } from "@/components/metaphors";
import { useT } from "@/lib/lang-context";
import { T } from "./texts";

type Props = {
  on: boolean;
  onToggle: () => void;
  title: ReactNode;
  /** Where the skill comes from (the tasks, or how many occupations list it). */
  note: ReactNode;
  /** The ESCO reference line under the note. */
  code: string;
  /** Public ID and plain label of the skill, for «Això no em quadra». */
  flag: { id: string; label: string };
};

/** A skill as a visa to stamp: «Sí, és meva» stamps it, and «Això no em quadra» sits underneath. */
export function VisaCard({ on, onToggle, title, note, code, flag }: Props) {
  const t = useT(T);
  return (
    <div className={flagCardClass}>
      <button type="button" className={`visa${on ? " on" : ""}`} aria-pressed={on} onClick={onToggle}>
        <h2>{title}</h2>
        <p>
          {note}
          <br />
          <span className="mono esco">{code}</span>
        </p>
        <span className="stamp-mini">{on ? <Stamp id="capital" size={62} animate /> : <span className="btn tiny yes">{t.yesMine}</span>}</span>
      </button>
      <FlagButton kind="skill" id={flag.id} about={t.flagAbout(flag.label)} />
    </div>
  );
}
