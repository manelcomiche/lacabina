import { timeBand } from "@/lib/metrics-events";
import { readJourney, track, writeJourney } from "@/lib/metrics";
import type { UserTask } from "@/lib/store";

/** Counts each list once, when it is first validated: was the copilot's list corrected, and how long it took. */
export function countValidation(tasks: UserTask[]) {
  const j = readJourney();
  if (!j.pending) return;
  track("tasks_validated", j.pending);
  if (j.pending === "copilot" && j.proposed) {
    const before = new Map(j.proposed.map((p) => [p.id, p.text.trim()]));
    const changes = {
      edita: tasks.some((x) => before.has(x.id) && before.get(x.id) !== x.text.trim()),
      afegeix: tasks.some((x) => !before.has(x.id) && x.kept),
      treu: tasks.some((x) => before.has(x.id) && !x.kept) || j.proposed.some((p) => !tasks.some((x) => x.id === p.id)),
    };
    track("tasks_checked", Object.values(changes).some(Boolean) ? "corregida" : "intacta");
    for (const [k, on] of Object.entries(changes)) if (on) track("tasks_change", k as keyof typeof changes);
  }
  if (j.tasksStart) track("tasks_time", timeBand(Date.now() - j.tasksStart));
  writeJourney((x) => ({ ...x, pending: undefined, proposed: undefined, tasksStart: undefined }));
}
