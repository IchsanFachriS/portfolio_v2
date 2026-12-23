/** Topographic contour lines, a cover for projects that have no image. `seed` varies the terrain. */
export function Contours({ seed }: { seed: number }) {
  const cx = 200 + Math.sin(seed * 2.1) * 70;
  const cy = 112 + Math.cos(seed * 1.7) * 28;
  const rings = Array.from({ length: 9 }, (_, r) => {
    const radius = 14 + r * 21;
    const points = Array.from({ length: 73 }, (_, i) => {
      const a = (i / 72) * Math.PI * 2;
      const wobble = 1 + 0.17 * Math.sin(a * 3 + seed * 1.3 + r * 0.16) + 0.09 * Math.sin(a * 5 + seed * 2.7 - r * 0.22);
      return `${(cx + Math.cos(a) * radius * wobble * 1.3).toFixed(1)},${(cy + Math.sin(a) * radius * wobble).toFixed(1)}`;
    });
    return `M${points.join("L")}Z`;
  });
  return (
    <svg viewBox="0 0 400 225" preserveAspectRatio="xMidYMid slice" className="h-full w-full" fill="none" aria-hidden>
      {rings.map((d, r) => (
        <path key={r} d={d} stroke={r === 3 ? "var(--accent)" : "var(--line)"} strokeWidth={r === 3 ? 1.5 : 1} />
      ))}
      <circle cx={cx.toFixed(1)} cy={cy.toFixed(1)} r="3" fill="var(--accent)" />
    </svg>
  );
}
