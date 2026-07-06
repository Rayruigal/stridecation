import { SCENES } from "./scenes";

// Destination scene — signature element (DESIGN_SYSTEM.md). SVG skyline per slug,
// with a bottom scrim for legibility; neutral dusk gradient fallback. Accepts an
// optional imageUrl so photography can replace the SVG later.
export function Scene({
  slug,
  height = 118,
  imageUrl,
  children,
}: {
  slug: string;
  height?: number;
  imageUrl?: string | null;
  children?: React.ReactNode;
}) {
  const s = SCENES[slug];
  return (
    <div className="relative overflow-hidden" style={{ height }}>
      {imageUrl ? (
        // eslint-disable-next-line @next/next/no-img-element -- external race photo, sizing handled by container
        <img src={imageUrl} alt="" className="absolute inset-0 h-full w-full object-cover" />
      ) : s ? (
        <svg
          viewBox="0 0 400 140"
          preserveAspectRatio="xMidYMax slice"
          className="absolute inset-0 block h-full w-full"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={`sky-${slug}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={s.sky[0]} />
              <stop offset="100%" stopColor={s.sky[1]} />
            </linearGradient>
          </defs>
          <rect x="0" y="0" width="400" height="140" fill={`url(#sky-${slug})`} />
          {s.shapes.map((sh, i) =>
            sh.t === "p" ? (
              <polygon key={i} points={sh.pts} fill={sh.f} opacity=".92" />
            ) : sh.t === "c" ? (
              <circle key={i} cx={sh.cx} cy={sh.cy} r={sh.r} fill={sh.f} />
            ) : (
              <rect key={i} x={sh.x} y={sh.y} width={sh.w} height={sh.h} fill={sh.f} opacity=".92" />
            ),
          )}
        </svg>
      ) : (
        // Neutral dusk fallback for races without a scene.
        <div className="absolute inset-0" style={{ background: "linear-gradient(to bottom, #6B7280, #2B3038)" }} />
      )}
      {children}
    </div>
  );
}
