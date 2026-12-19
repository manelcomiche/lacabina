"use client";

import { FlightPlan } from "@/components/flight-plan";
import Link from "@/components/LocalLink";
import { Icon } from "@/components/ui";
import { useT } from "@/lib/lang-context";
import { missionDone, useStore } from "@/lib/store";
import { T } from "./texts";
import type { Passport } from "./use-passport";

/**
 * «Pla de vol»: the three steps for the week after, then the missions of the chosen route, and
 * the way to the optional landing while it is not done.
 */
export function PlanTab({ p, landingLeft, onLanding }: { p: Passport; landingLeft: boolean; onLanding: () => void }) {
  const store = useStore();
  const t = useT(T);
  const r = p.route;
  return (
    <>
      <FlightPlan />

      <h2 className="small pp-missions-title">{t.missions}</h2>
      {r ? (
        <>
          <p className="small pp-route-line">
            <b>{r.name}</b>
            {t.gate(r.gate)}
            {p.destination ? t.destination(p.destination.label.toLowerCase()) : ""}
          </p>
          <ul className="missions pp-missions">
            {r.missions.map((m) => {
              const ok = missionDone(store, r, m.id);
              return (
                <li key={m.id} className={`mission${ok ? " done" : ""}`}>
                  <span className="dot">{ok ? "✓" : ""}</span>
                  <span className="t">{m.text}</span>
                  <span />
                </li>
              );
            })}
          </ul>
        </>
      ) : (
        <p className="muted small">
          {t.noRoute} <Link href="/destinacio">{t.routesStep}</Link>
          {t.noRouteRest}
        </p>
      )}
      <p className="muted small">{t.takeIt}</p>
      {landingLeft && (
        <div className="plan-next no-print">
          <button type="button" className="btn small" onClick={onLanding}>
            {t.lastStep} <Icon name="chevR" size={14} />
          </button>
        </div>
      )}
    </>
  );
}
