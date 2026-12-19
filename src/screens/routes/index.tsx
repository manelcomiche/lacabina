"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "@/components/LocalLink";
import { BackLink, Icon, NextLink, Panel } from "@/components/ui";
import { useMunicipality } from "@/hooks/useMunicipality";
import { nextAfterFor, prevBefore } from "@/lib/journey";
import { useLang, useT } from "@/lib/lang-context";
import { generalIsco, PILOT_ISCO } from "@/lib/occupation-journey";
import { ROUTE_RULE } from "@/lib/occupation-routes";
import { setMapRoutes } from "@/lib/route-map";
import { missionDone, useStore } from "@/lib/store";
import { useData } from "@/lib/use-data";
import { boardRoutes } from "./board-routes";
import { DeparturesBoard } from "./DeparturesBoard";
import { RouteDetail, type RouteTab } from "./RouteDetail";
import s from "./routes.module.css";
import { T } from "./texts";
import { useRouteNetwork } from "./use-route-network";

const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.motion === "0";

// The heart of the journey: the city map (3D, in the shell) with the routes that leave from the
// person's job, the departures board that lists the same routes (its accessible equivalent), and
// for the chosen route what they already carry, a flight plan and where to learn what is missing:
// the verified catalogue of public resources and the employment service of their municipality.
export default function RoutesScreen() {
  const store = useStore();
  const { route, set, update, earn, occupation, routeName, destination, demo } = store;
  const lang = useLang();
  const t = useT(T);
  const { DESTINATIONS, ROUTES } = useData();
  const next = nextAfterFor("/rutes", lang)!;
  // After choosing a route on the board, its details are the next thing to read: bring them into view.
  const detailRef = useRef<HTMLElement>(null);
  const tablistRef = useRef<HTMLDivElement>(null);
  const [jump, setJump] = useState<"detail" | "res" | null>(null);
  const [tab, setTab] = useState<RouteTab>("have");
  // The occupation the automatic routes start from: the chosen one, or 4110 in the detailed mode.
  const isco = generalIsco(occupation);
  const from = isco ?? PILOT_ISCO;
  const { index, neigh, mine, failed } = useRouteNetwork(from);
  const [municipality, chooseMunicipality] = useMunicipality(!demo);

  // Hand-made routes only in the 4110 mode; automatic routes for every occupation. One board, alphabetical.
  const routes = useMemo(() => boardRoutes(index, neigh, isco ? [] : ROUTES, lang), [index, neigh, isco, ROUTES, lang]);

  // The 3D map draws exactly these routes (lib/route-map.ts).
  useEffect(() => {
    if (index && neigh) setMapRoutes(routes.map((r) => ({ id: r.id, name: r.name })));
  }, [routes, index, neigh]);

  const r = routes.find((x) => x.id === route) ?? null;

  // A route chosen on the 3D map: keep its title for the passport, and it earns the same stamp as the board.
  useEffect(() => {
    if (!r) return;
    if (r.auto && routeName !== r.name) set("routeName", r.name);
    earn("ruta");
  }, [r, routeName, set, earn]);

  const choose = (id: string) => {
    const x = routes.find((y) => y.id === id);
    if (!x) return;
    update(() => ({ route: x.id, routeName: x.auto ? x.name : null }));
    earn("ruta");
    setJump("detail");
  };
  // Bring the chosen route (or its resources) into view and move the focus there.
  useEffect(() => {
    if (!jump) return;
    const el = jump === "res" ? tablistRef.current : detailRef.current;
    if (!el) return;
    setJump(null);
    el.scrollIntoView({ block: "start", behavior: reduced() ? "auto" : "smooth" });
    if (jump === "res") el.querySelector<HTMLElement>('[aria-selected="true"]')?.focus({ preventScroll: true });
    else el.focus({ preventScroll: true });
  }, [jump, route, tab]);
  const showResources = () => {
    setTab("res");
    setJump("res");
  };
  // Phones: back to the top of the panel, where the map strip opens again and the plane flies the route.
  const seeOnMap = () => {
    const body = detailRef.current?.closest(".panel-body");
    body?.scrollTo({ top: 0, behavior: reduced() ? "auto" : "smooth" });
    body?.querySelector<HTMLElement>("h1")?.focus({ preventScroll: true });
  };

  const loadingRoutes = !index || !neigh;
  const dest = DESTINATIONS.find((d) => d.id === destination);

  return (
    <Panel
      title={t.title}
      lede={t.lede}
      className={s.page}
      foot={
        <>
          <BackLink href={prevBefore("/rutes")} />
          <NextLink href={next.path}>{next.label}</NextLink>
        </>
      }
    >
      <div className={s.summary}>
        <p>
          <Icon name="compass" size={15} />{" "}
          {dest ? (
            <>
              {t.whereTo} <b>{dest.label}</b>.{" "}
            </>
          ) : (
            t.notSaid
          )}
          <Link href="/destinacio">{dest ? t.change : t.sayIt}</Link>
        </p>
        {/* A route chosen on the map is announced here, with the way to its details. */}
        <div aria-live="polite">
          {r && (
            <p>
              <Icon name="target" size={15} /> {t.chosenRoute} <b>{r.name}</b>.{" "}
              <button type="button" className={s.linkBtn} onClick={() => setJump("detail")}>
                {t.toDetail}
              </button>
            </p>
          )}
        </div>
      </div>

      {failed && !routes.length ? (
        <p className="note" role="alert">
          {t.loadFailed}
        </p>
      ) : loadingRoutes && isco ? (
        <p className="muted small" role="status">
          {t.searching}
        </p>
      ) : (
        <>
          <DeparturesBoard
            entries={routes.map((x) => ({ id: x.id, name: x.name, flap: x.flap, isco: x.isco, complete: x.missions.every((m) => missionDone(store, x, m.id)) }))}
            selected={route}
            onChoose={choose}
          />
          <p className={`muted small ${s.order}`}>
            {t.alphabetical} <b>{t.noRanking}</b>
          </p>
          {!loadingRoutes && neigh && !neigh.routes.length && (
            <p className="note">
              {t.noneFound}
              {neigh.essential ? "" : t.noneEssential}
              {t.noneHelp}
              <Link href="/recursos">{t.noneLink}</Link>.
            </p>
          )}
          <details className="disclosure">
            <summary>{t.howChosen}</summary>
            {!isco && <p>{t.handmade(ROUTES.map((x) => x.name))}</p>}
            <p>{t.rule(ROUTE_RULE.minShared, ROUTE_RULE.share * 100, ROUTE_RULE.fallbackShare * 100, neigh?.rule === "fallback")}</p>
          </details>
        </>
      )}

      {r && (
        <RouteDetail
          key={r.id}
          r={r}
          from={from}
          mine={mine}
          essential={neigh?.essential ?? 0}
          tab={tab}
          onTab={setTab}
          municipality={municipality}
          onMunicipality={chooseMunicipality}
          onShowResources={showResources}
          onSeeOnMap={seeOnMap}
          detailRef={detailRef}
          tablistRef={tablistRef}
        />
      )}
    </Panel>
  );
}
