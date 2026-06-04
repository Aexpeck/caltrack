import { useCountUp } from "@/hooks/useCountUp";

interface Props {
  consumed: number;
  goal: number;
  size?: number;
}

export function CalorieRing({ consumed, goal, size = 220 }: Props) {
  const stroke = 16;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const ratio = goal > 0 ? consumed / goal : 0;
  const pct = Math.min(1.25, ratio);
  const dashOffset = circumference * (1 - Math.min(1, pct));
  const remaining = Math.max(0, goal - consumed);
  const over = Math.max(0, consumed - goal);

  // green when healthy (<85%), yellow nearing (85-100%), red over goal (>100%)
  const status =
    ratio > 1 ? "over" : ratio > 0.85 ? "near" : "ok";
  const gradient =
    status === "over"
      ? ["oklch(0.65 0.22 25)", "oklch(0.72 0.2 35)"]
      : status === "near"
      ? ["oklch(0.78 0.17 80)", "oklch(0.82 0.16 95)"]
      : ["oklch(0.74 0.17 152)", "oklch(0.82 0.15 152)"];
  const glow = gradient[0];

  const consumedAnim = useCountUp(consumed);
  const remainingAnim = useCountUp(remaining);

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <defs>
          <linearGradient id="ring-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={gradient[0]} />
            <stop offset="100%" stopColor={gradient[1]} />
          </linearGradient>
        </defs>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="var(--color-muted)"
          strokeWidth={stroke}
          fill="none"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="url(#ring-gradient)"
          strokeWidth={stroke}
          strokeLinecap="round"
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          style={{
            transition: "stroke-dashoffset 1s cubic-bezier(0.4,0,0.2,1), stroke 0.5s",
            filter: `drop-shadow(0 0 10px ${glow})`,
          }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-muted-foreground">
          {status === "over" ? "Over goal" : "Remaining"}
        </span>
        <span className="mt-0.5 text-5xl font-extrabold tabular-nums text-foreground">
          {status === "over"
            ? Math.round(over).toLocaleString()
            : Math.round(remainingAnim).toLocaleString()}
        </span>
        <span className="text-[11px] font-medium text-muted-foreground">kcal</span>
        <div className="mt-3 flex items-center gap-3 text-[11px] font-semibold">
          <div className="text-center">
            <p className="tabular-nums text-foreground">{Math.round(consumedAnim).toLocaleString()}</p>
            <p className="text-[9px] uppercase tracking-wider text-muted-foreground">Eaten</p>
          </div>
          <span className="h-6 w-px bg-border" />
          <div className="text-center">
            <p className="tabular-nums text-foreground">{goal.toLocaleString()}</p>
            <p className="text-[9px] uppercase tracking-wider text-muted-foreground">Goal</p>
          </div>
        </div>
      </div>
    </div>
  );
}