"use client";

import { useEffect, useState } from "react";
import { COMPETENCES, ROUTES } from "@/lib/data";
import { missingForRoute, planIsco, unsealedSkills } from "@/lib/flight-plan";
import { useLang } from "@/lib/lang-context";
import { autoRouteCode } from "@/lib/occupation-routes";
import { loadOccupation } from "@/lib/occupations";
import { escoUri, useStore } from "@/lib/store";
import { useData } from "@/lib/use-data";

/** `list`: the Catalan labels the catalogue is matched against; `shown`: the same skills in the page's language. */
type Skills = { list: string[]; shown: string[]; from: "ruta" | "ocupacio"; ready: boolean };

/**
 * The skills the "Aprendre" step looks for: the ones the chosen route asks for and the person
 * lacks (as on /rutes), or, without a route, the essential skills of their occupation they
 * have not sealed on /capital.
 */
export function usePlanSkills(): Skills {
  const lang = useLang();
  const { ROUTES: LOCAL_ROUTES } = useData();
  const { route, occupation, escoSkills, confirmed } = useStore();
  const isco = planIsco(occupation);
  // The resource catalogue's skill keywords are Catalan: match with the Catalan route, show the localized one.
  const hand = ROUTES.find((r) => r.id === route);
  const handShown = LOCAL_ROUTES.find((r) => r.id === route)?.need ?? hand?.need;
  const target = route ? autoRouteCode(route) : null;
  const sealedKey = [...escoSkills.map(escoUri), ...confirmed.map((c) => COMPETENCES[c].escoUri ?? "")].join("|");
  const [state, setState] = useState<Skills>({ list: [], shown: [], from: "ocupacio", ready: false });

  useEffect(() => {
    if (hand) {
      setState({ list: hand.need, shown: handShown ?? hand.need, from: "ruta", ready: true });
      return;
    }
    let alive = true;
    setState((s) => ({ ...s, ready: false }));
    const sealed = new Set(sealedKey.split("|").filter(Boolean));
    Promise.all([loadOccupation(isco), target ? loadOccupation(target) : Promise.resolve(null)])
      .then(([mine, other]) => {
        if (!alive) return;
        if (mine && other) setState({ list: missingForRoute(mine, other, "ca"), shown: missingForRoute(mine, other, lang), from: "ruta", ready: true });
        else if (mine) setState({ list: unsealedSkills(mine, sealed, "ca"), shown: unsealedSkills(mine, sealed, lang), from: "ocupacio", ready: true });
        else setState({ list: [], shown: [], from: "ocupacio", ready: true });
      })
      // Without the atlas the step still works: it lists the occupation's resources.
      .catch(() => alive && setState({ list: [], shown: [], from: "ocupacio", ready: true }));
    return () => {
      alive = false;
    };
  }, [hand, handShown, isco, target, sealedKey, lang]);
  return state;
}
