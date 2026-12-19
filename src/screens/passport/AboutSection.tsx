"use client";

import { useState } from "react";
import { CopilotMode } from "@/components/CopilotMode";
import { AiMetaLine, Copilot, Icon } from "@/components/ui";
import { askCopilot, useCopilotStatus } from "@/lib/copilot-client";
import { occContext } from "@/lib/copilot";
import { useLang, useT } from "@/lib/lang-context";
import { useStore } from "@/lib/store";
import { T } from "./texts";
import type { Passport } from "./use-passport";

/** «Extracte»: the copilot drafts a headline, a summary and CV sentences from what the person confirmed; they edit it. */
export function AboutSection({ p }: { p: Passport }) {
  const { profile, meanings, log, escoSkills, set, update } = useStore();
  const lang = useLang();
  const t = useT(T);
  const copilot = useCopilotStatus();
  const [loading, setLoading] = useState(false);

  const generate = async () => {
    setLoading(true);
    const input = {
      tasks: p.keptLabels,
      competences: p.competences,
      destination: p.destination?.label,
      route: p.route?.name,
      meanings,
      flights: log.length,
    };
    // General mode: only the ISCO code and the ids of the confirmed ESCO skills are sent; the
    // server reads their labels from its own copy of the atlas.
    const res =
      p.isco && p.occDetail
        ? await askCopilot(
            "profile",
            { ...input, isco: p.isco, skills: escoSkills.map((k) => k.id) },
            {
              ...input,
              isco: p.isco,
              occ: occContext(p.occDetail),
              escoNames: escoSkills.map((k) => ({ label: lang === "en" && k.en ? k.en : k.label, knowledge: k.knowledge })),
            },
          )
        : await askCopilot("profile", input);
    update((s) => ({ profile: { ...s.profile, ...res.data, meta: { model: res.model, simulated: res.simulated, at: res.generatedAt } } }));
    setLoading(false);
  };

  return (
    <section className="pp-section">
      <h2>
        {t.about}
        <button type="button" className="btn tiny" onClick={generate} disabled={loading}>
          <Icon name="spark" size={14} /> {profile.headline ? t.redraft : t.draft}
        </button>
      </h2>
      <CopilotMode />
      {loading ? (
        <Copilot loading />
      ) : profile.about ? (
        <>
          <textarea rows={3} value={profile.about} onChange={(e) => set("profile", { ...profile, about: e.target.value })} aria-label={t.about} />
          <AiMetaLine meta={profile.meta} />
        </>
      ) : (
        <p className="muted small">
          {t.aboutEmpty}
          {copilot?.enabled && t.aboutSent}
        </p>
      )}
    </section>
  );
}
