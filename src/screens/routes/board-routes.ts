import { dataFor, type Mission, type Route } from "@/lib/data";
import type { Lang } from "@/lib/i18n";
import { autoMissions, autoRouteId, type compareSkills, type RouteRule } from "@/lib/occupation-routes";
import { occupationName, skillLabel, type OccupationSummary } from "@/lib/occupations";

/** A row of the departures board: one of the four hand-made routes of ISCO 4110, or an automatic one. */
export type BoardRoute = {
  id: string;
  flap: string;
  name: string;
  /** Four-digit ISCO-08 code of the destination. */
  isco: string;
  missions: Mission[];
  hand?: Route;
  auto?: { code: string; shared: number; summary: OccupationSummary };
};

/** The occupations that share enough essential ESCO skills with the person's (lib/occupation-routes.ts). */
export type Neighbours = { rule: RouteRule; essential: number; routes: [string, number][] };

/**
 * Every route of the board: the hand-made ones (only in the 4110 mode; empty in the general mode)
 * and the automatic ones for any occupation, in one alphabetical list.
 */
export function boardRoutes(index: OccupationSummary[] | null, neigh: Neighbours | null, handMade: Route[], lang: Lang): BoardRoute[] {
  const byCode = new Map((index ?? []).map((o) => [o.code, o]));
  const auto: BoardRoute[] = (neigh?.routes ?? [])
    .filter(([c]) => byCode.has(c))
    .map(([c, shared]) => ({
      id: autoRouteId(c),
      flap: `LCB${c}`,
      name: occupationName(byCode.get(c)!, lang),
      isco: c,
      missions: autoMissions(c, lang),
      auto: { code: c, shared, summary: byCode.get(c)! },
    }));
  const hand: BoardRoute[] = handMade.map((r) => ({ id: r.id, flap: `LCB${r.code}`, name: r.name, isco: r.isco.replace(/^ISCO-08\s*/, ""), missions: r.missions, hand: r }));
  return [...hand, ...auto].sort((a, b) => a.name.localeCompare(b.name, lang));
}

/**
 * What the chosen route lacks, for the public resources (the same query as its «Recursos» tab).
 * The catalogue matches skills by their Catalan words (lib/resources.ts), so it gets the Catalan
 * labels in every language.
 */
export function routeLacks(r: BoardRoute, cmp: ReturnType<typeof compareSkills> | null): string[] {
  return r.hand ? (dataFor("ca").ROUTES.find((x) => x.id === r.hand!.id)?.need ?? r.hand.need) : (cmp?.missing ?? []).slice(0, 15).map((x) => skillLabel(x, "ca").label);
}
