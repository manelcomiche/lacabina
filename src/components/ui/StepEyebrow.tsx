"use client";

import { messages } from "@/lib/i18n";
import { stepLabelFor } from "@/lib/journey";
import { useLang, useT } from "@/lib/lang-context";

const T = messages({
  ca: {
    optional: "Opcional",
    step: (n: number, of: number, name: string) => `Pas ${n} de ${of} · ${name}`,
    about: (min: number) => ` · uns ${min} min`,
  },
  en: {
    optional: "Optional",
    step: (n: number, of: number, name: string) => `Step ${n} of ${of} · ${name}`,
    about: (min: number) => ` · about ${min} min`,
  },
});

/** "Pas 2 de 6 · Cabina · uns 3 min" or "Opcional · Taller de pilotatge": the one numbering of the journey (lib/journey.ts). */
export function StepEyebrow({ path, extra }: { path: string; extra?: React.ReactNode }) {
  const t = useT(T);
  const s = stepLabelFor(path, useLang());
  if (!s) return <>{extra}</>;
  if (s.kind === "optional")
    return (
      <>
        <span className="step-opt">{t.optional}</span> {s.name}
        {extra ? <> · {extra}</> : null}
      </>
    );
  // The progress itself is drawn by the flight path in the header (components/shell/FlightStrip.tsx).
  return (
    <>
      {t.step(s.n, s.of, s.name)}
      {extra ? <> · {extra}</> : <span className="step-min">{t.about(s.min)}</span>}
    </>
  );
}
