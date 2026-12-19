// Structural comparison of a family (or the general pools) with its translation: everything that
// is not text must be identical, so a planted error keeps its `kind` and its place in both
// languages. Used when lib/flights/index.ts loads and by scripts/check-flights.mjs.

import type { Family, PromptRound, TowerCard } from "./types";

type Pools = { id: string; tower: TowerCard[]; prompts: PromptRound[] };
type Comparable = Pools & Partial<Pick<Family, "isco" | "flights">>;

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const has = (v: unknown) => typeof v === "string" && v.trim().length > 0;

/** Every difference that is not a text, as "where: what". Empty when the translation is aligned. */
export function shapeErrors(ca: Comparable, en: Comparable): string[] {
  const out: string[] = [];
  const err = (where: string, what: string) => out.push(`${where}: ${what}`);
  const at = ca.id;
  if (ca.id !== en.id) err(at, `id ${en.id} ≠ ${ca.id}`);
  if (!same(ca.isco, en.isco)) err(at, "ISCO prefixes differ");
  const fl = ca.flights ?? [];
  const efl = en.flights ?? [];
  if (fl.length !== efl.length) err(at, `${efl.length} flights ≠ ${fl.length}`);
  fl.forEach((f, i) => {
    const e = efl[i];
    const w = `${at}/${f.id}`;
    if (!e) return;
    if (e.id !== f.id) err(w, `flight id ${e.id} ≠ ${f.id}`);
    if (e.stamp !== f.stamp) err(w, "stamp differs");
    if (!same(e.practised, f.practised)) err(w, "practised competences differ");
    if (e.notes.length !== f.notes.length) err(w, `${e.notes.length} notes ≠ ${f.notes.length}`);
    for (const k of ["title", "task", "brief", "notesTitle", "draftTitle", "tip"] as const) if (!has(e[k])) err(w, `${k} is empty`);
    if (e.slots.length !== f.slots.length) err(w, `${e.slots.length} slots ≠ ${f.slots.length}`);
    f.slots.forEach((s, j) => {
      const es = e.slots[j];
      const ws = `${w} slot ${j + 1}`;
      if (!es) return;
      if (!has(es.text)) err(ws, "text is empty");
      if ((s.keep?.length ?? 0) !== (es.keep?.length ?? 0)) err(ws, "keep words: not the same number");
      if (has(s.matters) !== has(es.matters) || has(s.yours) !== has(es.yours)) err(ws, "matters/yours set on the slot in one language only");
      const v = s.wrong ?? [];
      const ev = es.wrong ?? [];
      if (v.length !== ev.length) err(ws, `${ev.length} wrong variants ≠ ${v.length}`);
      v.forEach((x, k) => {
        const y = ev[k];
        const wv = `${ws} variant ${k + 1}`;
        if (!y) return;
        if (y.kind !== x.kind) err(wv, `kind ${y.kind} ≠ ${x.kind}`);
        if (!has(y.text) || !has(y.error)) err(wv, "text or explanation is empty");
        if (!y.keep.length) err(wv, "no keep words");
        if (has(x.matters) !== has(y.matters) || has(x.yours) !== has(y.yours)) err(wv, "matters/yours set on the variant in one language only");
      });
    });
  });
  if (ca.tower.length !== en.tower.length) err(at, `${en.tower.length} tower cards ≠ ${ca.tower.length}`);
  ca.tower.forEach((t, i) => {
    const e = en.tower[i];
    if (e && e.lane !== t.lane) err(`${at} tower ${i + 1}`, `lane ${e.lane} ≠ ${t.lane}`);
  });
  if (ca.prompts.length !== en.prompts.length) err(at, `${en.prompts.length} prompt situations ≠ ${ca.prompts.length}`);
  ca.prompts.forEach((p, i) => {
    const e = en.prompts[i];
    if (!e) return;
    if (e.options.length !== p.options.length || e.options.some((o, k) => !!o.best !== !!p.options[k]?.best)) err(`${at} prompt ${i + 1}`, "options or best option differ");
  });
  return out;
}
