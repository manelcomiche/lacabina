"use client";

import type { Ref } from "react";
import { FlagButton } from "@/components/FlagButton";
import { serviceFor } from "@/components/municipality/MunicipalityPicker";
import { TabPanel, Tabs } from "@/components/Tabs";
import { Icon } from "@/components/ui";
import { useToday } from "@/hooks/useToday";
import { useT } from "@/lib/lang-context";
import { compareSkills } from "@/lib/occupation-routes";
import type { OccupationDetail } from "@/lib/occupations";
import { resourcesFor } from "@/lib/resources";
import { escoUri, missionDone, useStore } from "@/lib/store";
import { useData } from "@/lib/use-data";
import { routeLacks, type BoardRoute } from "./board-routes";
import { HaveTab } from "./HaveTab";
import { PlanTab } from "./PlanTab";
import { ResourcesTab } from "./ResourcesTab";
import s from "./routes.module.css";
import { T } from "./texts";
import { useTargetOccupation } from "./use-route-network";

export type RouteTab = "have" | "plan" | "res";

type Props = {
  r: BoardRoute;
  /** The occupation the routes start from (the person's, or 4110 in the detailed mode). */
  from: string;
  /** Its atlas entry, to compare skills with an automatic route's destination. */
  mine: OccupationDetail | null;
  /** How many essential skills the person's occupation has. */
  essential: number;
  tab: RouteTab;
  onTab: (tab: RouteTab) => void;
  municipality: string;
  onMunicipality: (id: string) => void;
  onShowResources: () => void;
  onSeeOnMap: () => void;
  /** The section, and its tab list: the screen brings them into view after a choice. */
  detailRef: Ref<HTMLElement>;
  tablistRef: Ref<HTMLDivElement>;
};

/**
 * The chosen route: where to learn what it lacks (one tap from the top), and three tabs: what the
 * person already brings, the flight plan of missions and the public resources.
 */
export function RouteDetail({ r, from, mine, essential, tab, onTab, municipality, onMunicipality, onShowResources, onSeeOnMap, detailRef, tablistRef }: Props) {
  const store = useStore();
  const { confirmed, escoSkills } = store;
  const t = useT(T);
  const { COMPETENCES } = useData();
  const today = useToday();
  const target = useTargetOccupation(r.auto?.code ?? null);

  const done = r.missions.filter((m) => missionDone(store, r, m.id)).length;
  const cmp = mine && target ? compareSkills(mine, target) : null;
  // Skills the person sealed on /capital, by ESCO URI (ESCO picks, or the 4110 competences that have one).
  const sealed = new Set([...escoSkills.map(escoUri), ...confirmed.map((c) => COMPETENCES[c].escoUri).filter((u): u is string => !!u)]);
  const lacks = routeLacks(r, cmp);
  const resIsco = r.hand ? r.hand.isco : (r.auto?.code ?? null);
  const resReady = !!r.hand || !!cmp;
  const resCount = resReady ? resourcesFor({ isco: resIsco, skills: lacks, on: today }).length : 0;
  const service = serviceFor(municipality);

  return (
    <section className={`fade-in ${s.detail}`} ref={detailRef} tabIndex={-1} aria-labelledby="ruta-h">
      <h2 id="ruta-h" className={s.title}>
        {r.name}
      </h2>
      <p className={s.sub}>
        ISCO-08 {r.isco}
        {r.auto && t.sharedSub(r.auto.shared)}
      </p>

      <div className={s.learn}>
        <p>
          <Icon name="book" size={18} />
          <b>{t.learn}</b> {resReady ? t.learnCount(resCount) : t.learnLoading}
          {t.learnService(service ? service.name : null)}
        </p>
        <button type="button" className="btn small" onClick={onShowResources}>
          {t.seeThem} <Icon name="chevR" size={14} />
        </button>
      </div>

      <Tabs
        ref={tablistRef}
        className={s.tablist}
        label={t.route(r.name)}
        tabs={[
          ["have", t.tabHave],
          ["plan", t.tabPlan(done, r.missions.length)],
          ["res", t.tabRes(resReady ? resCount : null)],
        ]}
        selected={tab}
        onSelect={onTab}
        idPrefix="ruta"
        panel="ruta-panell"
      />
      <TabPanel idPrefix="ruta" tab={tab} id="ruta-panell">
        {tab === "have" && <HaveTab r={r} cmp={cmp} sealed={sealed} essential={essential} />}
        {tab === "plan" && <PlanTab r={r} done={done} />}
        {tab === "res" && <ResourcesTab isco={resIsco} from={from} lacks={lacks} municipality={municipality} onMunicipality={onMunicipality} />}
      </TabPanel>

      <button type="button" className={`btn ghost small ${s.onMap}`} onClick={onSeeOnMap}>
        <Icon name="chevU" size={14} /> {t.onMap}
      </button>
      {/* The route's public ID: a hand-made one ("r1"), or the pair of occupations of an automatic one ("8332>5419"). */}
      <FlagButton kind="route" id={r.hand ? r.id : `${from}>${r.auto!.code}`} about={t.flagAbout(r.name)} />
    </section>
  );
}
