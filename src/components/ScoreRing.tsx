import { cn } from "@/lib/utils";

/** Circular score; shows a dash until something has been answered. */
export function ScoreRing({ percent, size = 72, className }: { percent: number | null; size?: number; className?: string }) {
  const stroke = Math.max(5, Math.round(size / 11));
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const filled = percent === null ? 0 : (percent / 100) * c;
  return (
    <div
      className={cn("relative shrink-0", className)}
      style={{ width: size, height: size }}
      role="img"
      aria-label={percent === null ? "No answers yet" : `${percent}% correct`}
    >
      <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={stroke} className="stroke-secondary" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${filled} ${c}`}
          className="stroke-primary transition-[stroke-dasharray] duration-500"
        />
      </svg>
      <span
        className="absolute inset-0 flex items-center justify-center font-display font-semibold text-foreground"
        style={{ fontSize: size * 0.27 }}
      >
        {percent === null ? "–" : `${percent}%`}
      </span>
    </div>
  );
}
