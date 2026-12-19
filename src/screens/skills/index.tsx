"use client";

import { useMemo } from "react";
import { BackLink, EmptyState, Icon, NextLink, Panel } from "@/components/ui";
import { nextAfterFor, prevBefore } from "@/lib/journey";
import { useLang, useT } from "@/lib/lang-context";
import { generalIsco } from "@/lib/occupation-journey";
import { suggestedCompetences, useStore } from "@/lib/store";
import { useOccupationDetail } from "@/lib/use-occupation";
import { EscoSkills } from "./EscoSkills";
import { PilotSkills } from "./PilotSkills";
import { splitSkills } from "./split-skills";
import { T } from "./texts";

// Step «Competències» (/capital): the skills behind the person's tasks, as visas they stamp when
// they recognise them. Any occupation gets its essential ESCO skills; the pilot (ISCO 4110), the
// hand-made competences of its task catalogue. The stamped ones go to the passport.
export default function SkillsScreen() {
  const { tasks, confirmed, occupation, escoSkills } = useStore();
  const lang = useLang();
  const t = useT(T);
  const isco = generalIsco(occupation);
  const occ = useOccupationDetail(isco);
  const detail = occ.status === "ready" ? occ.detail : null;
  const kept = tasks.filter((x) => x.kept);
  const suggestions = suggestedCompetences(tasks, lang);
  const split = useMemo(() => (detail ? splitSkills(detail, tasks.filter((x) => x.kept), lang) : null), [detail, tasks, lang]);

  const visaCount = isco ? escoSkills.length : confirmed.length;
  const empty = isco ? !kept.length : !suggestions.length;
  const next = nextAfterFor("/capital", lang)!;

  return (
    <Panel
      title={t.title}
      lede={isco ? t.ledeGeneral : t.lede}
      foot={
        <>
          <BackLink href={prevBefore("/capital")} />
          <span className="foot-note" aria-live="polite">
            {t.stamped(visaCount)}
          </span>
          <NextLink href={next.path}>{next.label}</NextLink>
        </>
      }
    >
      {empty ? (
        <EmptyState title={t.empty} href="/punt-de-partida" cta={t.toTasks} />
      ) : isco ? (
        !detail || !split ? (
          <p className="muted small" role="status">
            {occ.status === "error" ? t.loadFailed : t.loading}
          </p>
        ) : (
          <EscoSkills detail={detail} split={split} />
        )
      ) : (
        <PilotSkills suggestions={suggestions} />
      )}
      {!empty && (
        <p className="muted small skills-next">
          <Icon name="compass" size={14} /> <b>{t.nextUse}</b>
          {t.nextUseText}
        </p>
      )}
    </Panel>
  );
}
