"use client";

import type { Level } from "@/lib/data";
import { fmtNum, messages } from "@/lib/i18n";
import { useLang, useT } from "@/lib/lang-context";
import { useData } from "@/lib/use-data";

const T = messages({
  ca: {
    level: (level: number, name: string, score: string | null) => `nivell ${level} de 4, ${name}${score ? ` (OIT ${score})` : ""}`,
    none: "sense lectura de les fonts",
  },
  en: {
    level: (level: number, name: string, score: string | null) => `level ${level} of 4, ${name}${score ? ` (ILO ${score})` : ""}`,
    none: "no reading from the sources",
  },
});

/**
 * Analog dial in the style of a 1960s cockpit gauge. Four sectors, the ILO's quarter bands, are the four
 * levels. `score` (ILO, 0–1) puts the needle on the exact value; without it, the needle points at the
 * middle of the level's sector.
 */
export function Dial({ level, score = null, size = 88, dark = false, label }: { level: Level | null; score?: number | null; size?: number; dark?: boolean; label?: string }) {
  const t = useT(T);
  const lang = useLang();
  const { LEVELS } = useData();
  const r = 40;
  const cx = 50;
  const cy = 54;
  const start = Math.PI * 1.15;
  const end = Math.PI * -0.15;
  const angle = (i: number) => start + ((end - start) * i) / 4;
  const pt = (a: number, rr: number) => [+(cx + Math.cos(a) * rr).toFixed(2), +(cy - Math.sin(a) * rr).toFixed(2)];
  const arc = (i: number) => {
    const [x1, y1] = pt(angle(i), r);
    const [x2, y2] = pt(angle(i + 1) + 0.03, r);
    return `M${x1} ${y1} A${r} ${r} 0 0 1 ${x2} ${y2}`;
  };
  const [nx, ny] = pt(angle(score != null ? Math.min(3.97, Math.max(0.03, score * 4)) : (level ?? 0.15) - 0.5), r - 10);
  const face = dark ? "#16203a" : "#F6EFE1";
  const ink = dark ? "#F6EFE1" : "#1F2A44";
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" role="img" aria-label={`${label ? label + ": " : ""}${level ? t.level(level, LEVELS[level].name, score != null ? fmtNum(score, lang) : null) : t.none}`}>
      <circle cx="50" cy="54" r="47" fill={dark ? "#0b1222" : "#1F2A44"} />
      <circle cx="50" cy="54" r="44" fill={face} />
      {([1, 2, 3, 4] as Level[]).map((l, i) => (
        <path key={l} d={arc(i)} stroke={LEVELS[l].color} strokeWidth={l === level ? 9 : 6} fill="none" opacity={l === level ? 1 : 0.4} />
      ))}
      {Array.from({ length: 17 }, (_, i) => {
        const a = start + ((end - start) * i) / 16;
        const [x1, y1] = pt(a, r - 7);
        const [x2, y2] = pt(a, r - (i % 4 === 0 ? 13 : 10));
        return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={ink} strokeWidth={i % 4 === 0 ? 1.6 : 0.8} />;
      })}
      <line x1={cx} y1={cy} x2={nx} y2={ny} stroke="#E0662B" strokeWidth="3" strokeLinecap="round" />
      <circle cx={cx} cy={cy} r="5" fill={ink} />
      <text x="50" y="84" textAnchor="middle" fontSize="11" fontFamily="var(--font-mono)" fill={ink}>
        {level ? `${level}/4` : "—"}
      </text>
    </svg>
  );
}
