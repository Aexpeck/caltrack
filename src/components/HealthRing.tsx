import { scoreLabel } from "@/lib/health";

interface Props {
  score: number;
  size?: number;
}

export function HealthRing({ score, size = 140 }: Props) {
  const stroke = 12;
  const radius = (size - stroke) / 2;
  const c = 2 * Math.PI * radius;
  const offset = c * (1 - Math.max(0, Math.min(100, score)) / 100);
  const meta = scoreLabel(score);
  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <defs>
          <linearGradient id="hs-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="oklch(0.74 0.17 152)" />
            <stop offset="100%" stopColor="oklch(0.82 0.15 152)" />
          </linearGradient>
        </defs>
        <circle cx={size / 2} cy={size / 2} r={radius} stroke="var(--color-muted)" strokeWidth={stroke} fill="none" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="url(#hs-grad)"
          strokeWidth={stroke}
          strokeLinecap="round"
          fill="none"
          strokeDasharray={c}
          strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset 1s cubic-bezier(0.4,0,0.2,1)" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-3xl font-bold tabular-nums text-foreground">{score}</span>
        <span className={`text-[10px] font-bold uppercase tracking-wider ${meta.tone}`}>
          {meta.label}
        </span>
      </div>
    </div>
  );
}