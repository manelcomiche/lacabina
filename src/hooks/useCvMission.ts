import { useStore } from "@/lib/store";

/** The mission every route has, hand-made and automatic alike (lib/data/routes.ts, lib/occupation-routes.ts). */
const CV_MISSION = "m4";

/**
 * «Copia una frase del teu passaport al CV»: taking a passport sentence to a CV (copying it, or the
 * Europass file) completes mission m4 of the chosen route. Returns the function that marks it;
 * without a route there is nothing to mark.
 */
export function useCvMission(): (routeId: string | null | undefined) => void {
  const { missions, update } = useStore();
  return (routeId) => {
    if (!routeId || (missions[routeId] ?? []).includes(CV_MISSION)) return;
    update((s) => ({ missions: { ...s.missions, [routeId]: [...(s.missions[routeId] ?? []), CV_MISSION] } }));
  };
}
