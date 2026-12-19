"use client";

import { useSvgId } from "@/hooks/useSvgId";
import type { StampId } from "@/lib/data";
import { messages } from "@/lib/i18n";
import { useT } from "@/lib/lang-context";
import { useData } from "@/lib/use-data";

const T = messages({
  ca: {
    pending: ": segell pendent",
    stamp: (label: string) => `Segell: ${label}`,
  },
  en: {
    pending: ": stamp not earned yet",
    stamp: (label: string) => `Stamp: ${label}`,
  },
});

function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

const SHAPES = {
  round: (id: string) => (
    <>
      <circle cx="60" cy="60" r="54" fill="none" stroke="currentColor" strokeWidth="4" />
      <circle cx="60" cy="60" r="44" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path id={id} d="M 20 60 A 40 40 0 0 1 100 60" fill="none" />
    </>
  ),
  rect: () => (
    <>
      <rect x="6" y="22" width="108" height="76" rx="6" fill="none" stroke="currentColor" strokeWidth="4" />
      <rect x="13" y="29" width="94" height="62" rx="3" fill="none" stroke="currentColor" strokeWidth="1.5" />
    </>
  ),
  oct: () => (
    <>
      <polygon points="38,6 82,6 114,38 114,82 82,114 38,114 6,82 6,38" fill="none" stroke="currentColor" strokeWidth="4" />
      <polygon points="41,14 79,14 106,41 106,79 79,106 41,106 14,79 14,41" fill="none" stroke="currentColor" strokeWidth="1.5" />
    </>
  ),
};

/**
 * A passport stamp: ink with a worn texture, tilted by a fixed angle per stamp (from its id, so it
 * never changes between renders). Not earned yet: an empty dashed slot with its name.
 */
export function Stamp({ id, date, size = 92, earned = true, animate = false }: { id: StampId; date?: string; size?: number; earned?: boolean; animate?: boolean }) {
  const t = useT(T);
  const s = useData().STAMPS[id];
  const uid = useSvgId();
  const rot = (hash(id) % 22) - 11;
  if (!earned)
    return (
      <div className="stamp-slot" style={{ width: size, height: size }}>
        <span>{s.label}</span>
        <span className="sr-only">{t.pending}</span>
      </div>
    );
  return (
    <svg
      className={`stamp${animate ? " stamp-in" : ""}`}
      width={size}
      height={size}
      viewBox="0 0 120 120"
      style={{ color: s.color, transform: `rotate(${rot}deg)` }}
      role="img"
      aria-label={t.stamp(s.label)}
    >
      <defs>
        <filter id={`g${uid}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={hash(id) % 50} />
          <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.1 1.45" />
          <feComposite in="SourceGraphic" operator="in" />
        </filter>
      </defs>
      <g filter={`url(#g${uid})`} opacity="0.95">
        {SHAPES[s.shape](`p${uid}`)}
        {s.shape === "round" ? (
          <text fontSize="11" fontFamily="var(--font-mono)" fontWeight="600" letterSpacing="1.5" fill="currentColor">
            <textPath href={`#p${uid}`} startOffset="50%" textAnchor="middle">
              {s.place.toUpperCase()}
            </textPath>
          </text>
        ) : (
          <text x="60" y={s.shape === "rect" ? 44 : 40} textAnchor="middle" fontSize="9" fontFamily="var(--font-mono)" letterSpacing="1.2" fill="currentColor">
            {s.place.toUpperCase()}
          </text>
        )}
        <text x="60" y={s.shape === "round" ? 72 : 66} textAnchor="middle" fontSize={s.label.length > 14 ? 10 : 12.5} fontFamily="var(--font-display)" fontWeight="700" fill="currentColor">
          {s.label.toUpperCase()}
        </text>
        <text x="60" y={s.shape === "round" ? 88 : 82} textAnchor="middle" fontSize="9" fontFamily="var(--font-mono)" fill="currentColor">
          {date ?? "LCB · 2026"}
        </text>
      </g>
    </svg>
  );
}
