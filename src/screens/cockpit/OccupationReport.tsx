"use client";

import { fmtNum } from "@/lib/i18n";
import { INSTRUMENTS, sourceName, SOURCES } from "@/lib/instruments";
import { useLang, useT } from "@/lib/lang-context";
import { categoryName, occupationName, type OccupationDetail } from "@/lib/occupations";
import { useData } from "@/lib/use-data";
import { T } from "./texts";

function ReportRows({ rows }: { rows: { source: string; date: string; value: string; note: string }[] }) {
  return (
    <>
      {rows.map((r) => {
        const v = parseFloat(r.value.replace(",", "."));
        return (
          <div key={r.source} className="occ-row">
            <span className="occ-src">
              {r.source}
              <small>{r.date}</small>
            </span>
            <span className="occ-bar" aria-hidden="true">
              <i style={{ width: `${v * 100}%` }} />
            </span>
            <b className="occ-val">{r.value}</b>
            <span className="occ-note">{r.note}</span>
          </div>
        );
      })}
    </>
  );
}

/** The pilot occupation (ISCO 4110): each published study's reading, side by side and never averaged. */
export function PilotReport() {
  const t = useT(T);
  const { OCCUPATION_REF } = useData();
  return (
    <section className="occ" aria-label={t.report}>
      <header>
        <span className="occ-k">{t.reportHead}</span>
        <b>
          {OCCUPATION_REF.name} <span className="mono">{OCCUPATION_REF.isco}</span>
        </b>
      </header>
      <ReportRows rows={OCCUPATION_REF.readings} />
      <p className="occ-foot">{t.pilotFoot(INSTRUMENTS.generated.split("-").reverse().join("/"))}</p>
    </section>
  );
}

/** μ, σ and gradient of the ILO for any occupation, as published (lib/occupations.ts). */
export function OccupationReport({ o }: { o: OccupationDetail }) {
  const lang = useLang();
  const t = useT(T);
  return (
    <section className="occ" aria-label={t.report}>
      <header>
        <span className="occ-k">{t.reportHead}</span>
        <b>
          {occupationName(o, lang)} <span className="mono">ISCO-08 {o.code}</span>
        </b>
      </header>
      <ReportRows
        rows={[
          {
            source: sourceName("ilo", lang),
            date: SOURCES.ilo.year,
            value: fmtNum(o.mean, lang),
            note: t.meanNote(o.taskCount, fmtNum(o.sd, lang), categoryName(o, lang)),
          },
        ]}
      />
      <p className="occ-foot">{t.occFoot}</p>
    </section>
  );
}
