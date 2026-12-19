import { planIsco, resolvePlan } from "@/lib/flight-plan";
import { useLang } from "@/lib/lang-context";
import { generalIsco } from "@/lib/occupation-journey";
import { resolveRoute } from "@/lib/occupation-routes";
import { occupationName } from "@/lib/occupations";
import { competencesWithPractice, flightMinutes, licenceFor, passportCompetences, taskLabel, useStore } from "@/lib/store";
import { useData } from "@/lib/use-data";
import { useOccupationDetail } from "@/lib/use-occupation";

/** Practice time as the passport shows it: "1 h 05 min". */
export const hoursMinutes = (m: number) => `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, "0")} min`;

/**
 * What the passport shows, worked out once from the journey: practice time and licence, the
 * competences, the kept tasks in the page's language, the occupation, the route and destination,
 * and the final flight plan. The screen reads it and hands it to its tabs and to the PDF.
 */
export function usePassport() {
  const { tasks, confirmed, log, route: routeId, routeName, destination, occupation, escoSkills, flightPlan } = useStore();
  const lang = useLang();
  const { DESTINATIONS, ROUTES } = useData();
  const minutes = flightMinutes(log);
  const kept = tasks.filter((t) => t.kept);
  // The person's occupation (title in the page's language and ISCO code), also for 4110.
  const occ = useOccupationDetail(occupation);
  const occDetail = occ.status === "ready" ? occ.detail : null;
  return {
    minutes,
    licence: licenceFor(minutes, lang),
    /** The 4110 competences with practice, for the copilot's draft. */
    competences: competencesWithPractice(confirmed, log),
    /** Every competence on the passport: ESCO skills of the general mode and the 4110 ones, with their ESCO URI. */
    allCompetences: passportCompetences({ confirmed, log, escoSkills }, lang),
    kept,
    /** The kept tasks as shown in the page's language (catalogue and ILO tasks by id; the person's own as written). */
    keptLabels: kept.map((t) => taskLabel(t, lang, occDetail)),
    occDetail,
    occupationInfo: occDetail ? { title: occupationName(occDetail, lang), isco: occDetail.code } : undefined,
    /** ISCO code in the general mode (any occupation but 4110), else null. */
    isco: generalIsco(occupation),
    route: resolveRoute(routeId, routeName, ROUTES, lang),
    destination: DESTINATIONS.find((d) => d.id === destination),
    /** The final flight plan: the steps the person picked (lib/flight-plan.ts), resolved to titles and links. */
    planSteps: resolvePlan(flightPlan, planIsco(occupation), lang),
  };
}

export type Passport = ReturnType<typeof usePassport>;
