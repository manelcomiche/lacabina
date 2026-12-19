import { FLIGHT_LENGTHS } from "@/lib/data";

/** The practice time offered by default in the debrief: the measured time, rounded to the nearest option. */
export function nearestLength(ms: number): number {
  const min = ms / 60000;
  return FLIGHT_LENGTHS.reduce((best, f) => (Math.abs(f.min - min) < Math.abs(best - min) ? f.min : best), FLIGHT_LENGTHS[0].min);
}
