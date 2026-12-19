"use client";

import { useState, type ReactNode } from "react";
import styles from "@/components/occupation.module.css";
import { useLang, useT } from "@/lib/lang-context";
import { capFirst } from "@/lib/occupation-routes";
import { skillLabel, type OccupationDetail } from "@/lib/occupations";
import { useStore, type EscoPick } from "@/lib/store";
import { HowItWorks } from "./HowItWorks";
import { SkillsPreview } from "./SkillsPreview";
import { idOf, type Skill, type SkillSplit } from "./split-skills";
import { T } from "./texts";
import { VisaCard } from "./VisaCard";

const SHOWN = 12;

/** A group of skill cards under its label: the first ones, and the rest on demand. Nothing when empty. */
function SkillGroup<X>({ label, items, card }: { label: string; items: X[]; card: (x: X) => ReactNode }) {
  const t = useT(T);
  const [all, setAll] = useState(false);
  if (!items.length) return null;
  return (
    <>
      <p className={styles.skillGroup}>{label}</p>
      <div className="visas">{(all ? items : items.slice(0, SHOWN)).map(card)}</div>
      {items.length > SHOWN && (
        <button type="button" className={styles.linkBtn} aria-expanded={all} onClick={() => setAll(!all)}>
          {all ? t.less : t.all(items.length)}
        </button>
      )}
    </>
  );
}

/** One ESCO skill as a visa: stamping it saves it to the passport with its labels. */
function EscoSkillCard({ skill, note }: { skill: Skill; note: ReactNode }) {
  const { escoSkills, update, earn } = useStore();
  const lang = useLang();
  const t = useT(T);
  const id = idOf(skill);
  const on = escoSkills.some((k) => k.id === id);
  const label = skillLabel(skill, lang);
  const toggle = () => {
    // Saved with the Catalan label (or ESCO's Spanish one) in every language; `en` keeps ESCO's English label.
    const ca = skillLabel(skill, "ca");
    const pick: EscoPick = { id, label: ca.label, official: ca.official, en: skill.en, knowledge: skill.kind === "knowledge" };
    update((st) => ({ escoSkills: on ? st.escoSkills.filter((k) => k.id !== id) : [...st.escoSkills, pick] }));
    if (!on) earn("capital");
  };
  return (
    <VisaCard
      on={on}
      onToggle={toggle}
      title={
        <>
          {capFirst(label.label)}
          {/* The Spanish-label notice is Catalan only: in English the label is ESCO's own. */}
          {lang === "ca" && label.official && <span className={styles.official}>{t.officialEs}</span>}
        </>
      }
      note={note}
      code={t.essential(skill.kind === "knowledge")}
      flag={{ id, label: label.label }}
    />
  );
}

/**
 * General mode: the essential ESCO skills of the occupation, first the ones related to the
 * person's tasks (with the words they share) and then the others, in ESCO's order.
 */
export function EscoSkills({ detail, split }: { detail: OccupationDetail; split: SkillSplit }) {
  const { escoSkills } = useStore();
  const lang = useLang();
  const t = useT(T);
  return (
    <>
      <HowItWorks />
      <SkillGroup
        label={t.related}
        items={split.related}
        card={({ skill, from, words }) => (
          <EscoSkillCard
            key={skill.uri}
            skill={skill}
            note={
              <>
                {t.from} {from.slice(0, 2).join(" · ").toLowerCase()} <span className="muted">{t.share(words.slice(0, 3))}</span>
              </>
            }
          />
        )}
      />
      <SkillGroup
        label={split.related.length ? t.otherEssential : t.essentialAll}
        items={split.others}
        card={(s) => <EscoSkillCard key={s.uri} skill={s} note={t.listedBy(s.occupations, detail.escoOccupations.length, detail.code)} />}
      />
      {!split.related.length && !split.others.length && <p className="note">{t.noneEssential}</p>}
      <details className="small skills-how">
        <summary>{t.howChosen}</summary>
        <p>{t.howChosenText(detail.code)}</p>
      </details>
      <SkillsPreview count={escoSkills.length} names={escoSkills.map((k) => capFirst(lang === "en" ? k.en : k.label))} />
    </>
  );
}
