/** Pilot's wings with the licence code in the badge, on the passport. Decorative: the page names the licence beside it. */
export function Wings({ code, size = 64 }: { code: string; size?: number }) {
  return (
    <svg width={size * 2} height={size} viewBox="0 0 160 80" aria-hidden="true" className="wings">
      <g fill="#D9A43C" stroke="#8a6414" strokeWidth="1">
        {[0, 1, 2, 3, 4].map((i) => (
          <path key={`l${i}`} d={`M62 ${30 + i * 6} C 40 ${26 + i * 6} ${20 - i * 2} ${22 + i * 7} ${4 + i * 6} ${18 + i * 8} C ${24 + i * 4} ${30 + i * 6} 44 ${36 + i * 5} 62 ${38 + i * 5}Z`} />
        ))}
        {[0, 1, 2, 3, 4].map((i) => (
          <path key={`r${i}`} d={`M98 ${30 + i * 6} C 120 ${26 + i * 6} ${140 + i * 2} ${22 + i * 7} ${156 - i * 6} ${18 + i * 8} C ${136 - i * 4} ${30 + i * 6} 116 ${36 + i * 5} 98 ${38 + i * 5}Z`} />
        ))}
      </g>
      <circle cx="80" cy="40" r="20" fill="#1F2A44" stroke="#D9A43C" strokeWidth="3" />
      <text x="80" y="44" textAnchor="middle" fontSize={code.length > 3 ? 10 : 12} fontFamily="var(--font-mono)" fontWeight="600" fill="#F6EFE1">
        {code}
      </text>
    </svg>
  );
}
