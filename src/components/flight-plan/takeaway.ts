import { stepCount, type FlightPlan } from "@/lib/flight-plan";
import { journeyDone, markDone, track } from "@/lib/metrics";
import type { MetricValue } from "@/lib/metrics-events";

/** Counts, once per device, how many steps the plan had the first time it was taken away (PDF or reminder). */
export function trackPlanTakeaway(plan: FlightPlan) {
  if (journeyDone("plan_steps")) return;
  track("plan_steps", String(stepCount(plan)) as MetricValue<"plan_steps">);
  markDone("plan_steps");
}
