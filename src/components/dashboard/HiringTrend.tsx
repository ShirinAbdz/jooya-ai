// Decorative trend chart. Replace `points` with real monthly hires when available.
const points = [18, 22, 20, 30, 26, 38, 34, 46, 42, 55, 50, 64];

export function HiringTrend({ isFa }: { isFa: boolean }) {
  const w = 600;
  const h = 160;
  const max = Math.max(...points);
  const step = w / (points.length - 1);
  const coords = points.map((p, i) => [i * step, h - (p / max) * (h - 16) - 8]);
  const line = coords.map(([x, y], i) => `${i ? "L" : "M"}${x},${y}`).join(" ");
  const area = `${line} L${w},${h} L0,${h} Z`;

  return (
    <section className="rounded-2xl border bg-card p-6 shadow-sm shadow-primary/5">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">
          {isFa ? "روند استخدام" : "Hiring trend"}
        </h2>
        <span className="rounded-full bg-primary/10 px-3 py-1 text-xs text-primary">
          {isFa ? "نمونه" : "Sample"}
        </span>
      </div>
      <svg
        viewBox={`0 0 ${w} ${h}`}
        className="mt-4 h-40 w-full"
        preserveAspectRatio="none"
        role="img"
        aria-label={isFa ? "نمودار روند استخدام" : "Hiring trend chart"}
      >
        <defs>
          <linearGradient id="hire-fill" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.3" />
            <stop offset="100%" stopColor="var(--primary)" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={area} fill="url(#hire-fill)" />
        <path
          d={line}
          fill="none"
          stroke="var(--primary)"
          strokeWidth="2.5"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    </section>
  );
}
