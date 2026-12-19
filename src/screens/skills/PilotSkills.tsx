"use client";

import { useT } from "@/lib/lang-context";
import { useStore, type suggestedCompetences } from "@/lib/store";
import { useData } from "@/lib/use-data";
import { HowItWorks } from "./HowItWorks";
import { SkillsPreview } from "./SkillsPreview";
import { T } from "./texts";
import { VisaCard } from "./VisaCard";

/** The pilot occupation (ISCO 4110): the hand-made competences suggested by the person's tasks. */
export function PilotSkills({ suggestions }: { suggestions: ReturnType<typeof suggestedCompetences> }) {
  const { confirmed, set, earn } = useStore();
  const t = useT(T);
  const { COMPETENCES } = useData();
  const toggle = (id: (typeof confirmed)[number]) => {
    const on = confirmed.includes(id);
    set("confirmed", on ? confirmed.filter((c) => c !== id) : [...confirmed, id]);
    if (!on) earn("capital");
  };
  return (
    <>
      <HowItWorks />
      <div className="visas">
        {suggestions.map(({ id, from }) => (
          <VisaCard
            key={id}
            on={confirmed.includes(id)}
            onToggle={() => toggle(id)}
            title={COMPETENCES[id].name}
            note={
              <>
                {t.from} {from.slice(0, 2).join(" · ").toLowerCase()}
              </>
            }
            code={COMPETENCES[id].esco}
            flag={{ id, label: COMPETENCES[id].name }}
          />
        ))}
      </div>
      <SkillsPreview count={confirmed.length} names={confirmed.map((c) => COMPETENCES[c].name)} />
    </>
  );
}
