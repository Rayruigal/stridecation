// Elevation sparkline — signature element. Pine line + pineSoft fill over a
// 12-point relative profile, non-scaling stroke (DESIGN_SYSTEM.md).
export function ElevProfile({ profile }: { profile: number[] }) {
  if (!profile.length) return null;
  const pts = profile
    .map((v, i) => `${(i / (profile.length - 1)) * 100},${46 - v * 0.42}`)
    .join(" ");
  return (
    <svg viewBox="0 0 100 48" preserveAspectRatio="none" className="block h-12 w-full" aria-hidden="true">
      <polygon points={`0,48 ${pts} 100,48`} fill="var(--color-pineSoft)" />
      <polyline points={pts} fill="none" stroke="var(--color-pine)" strokeWidth="1.6" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
