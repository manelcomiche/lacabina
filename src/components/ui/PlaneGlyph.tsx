/** The small plane seen from above: on the primary buttons, the flight path and the copilot's avatar. */
export function PlaneGlyph({ size = 18, color = "currentColor" }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill={color}
        d="M21.5 11.2 14 10.4 10.6 3.3a.9.9 0 0 0-.8-.5H8.6l1.9 7.4-4.8-.5-1.6-2.3H2.6l1 4.6-1 4.6h1.5l1.6-2.3 4.8-.5-1.9 7.4h1.2c.3 0 .6-.2.8-.5L14 13.6l7.5-.8c.7-.1 1.2-.4 1.2-.8s-.5-.7-1.2-.8Z"
      />
    </svg>
  );
}
