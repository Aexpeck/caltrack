import { useCountUp } from "@/hooks/useCountUp";

interface Props {
  label: string;
  current: number;
  target: number;
  unit?: string;
  color: "protein" | "carbs" | "fat";
}

// Spec: Protein = Blue, Carbs = Orange, Fat = Purple
const colorMap = {
  protein: {
    bg: "bg-[oklch(0.72_0.14_240/0.15)]",
    text: "text-[oklch(0.62_0.18_240)]",
    bar: "linear-gradient(90deg, oklch(0.62 0.18 240), oklch(0.72 0.16 220))",
    dot: "oklch(0.62 0.18 240)",
  },
  carbs: {
    bg: "bg-[oklch(0.78_0.16_55/0.15)]",
    text: "text-[oklch(0.68_0.18_55)]",
    bar: "linear-gradient(90deg, oklch(0.7 0.2 45), oklch(0.78 0.18 70))",
    dot: "oklch(0.7 0.2 45)",
  },
  fat: {
    bg: "bg-[oklch(0.7_0.18_300/0.15)]",
    text: "text-[oklch(0.6_0.2_300)]",
    bar: "linear-gradient(90deg, oklch(0.55 0.22 300), oklch(0.7 0.18 285))",
    dot: "oklch(0.6 0.2 300)",
  },
} as const;

export function MacroCard({ label, current, target, unit = "g", color }: Props) {
  const pct = Math.min(100, target > 0 ? (current / target) * 100 : 0);
  const c = colorMap[color];
  const animCurrent = useCountUp(current);
  const animPct = useCountUp(pct);
  return (
    <div className="flex-1 rounded-2xl bg-card p-3 shadow-soft transition-transform active:scale-95">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <span className="size-2 rounded-full" style={{ background: c.dot }} />
          <span className="text-[11px] font-bold uppercase tracking-wide text-muted-foreground">
            {label}
          </span>
        </div>
        <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${c.bg} ${c.text}`}>
          {Math.round(animPct)}%
        </span>
      </div>
      <div className="mt-2 flex items-baseline gap-1">
        <span className="text-xl font-extrabold tabular-nums text-foreground">
          {Math.round(animCurrent)}
        </span>
        <span className="text-[11px] text-muted-foreground">/ {target}{unit}</span>
      </div>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-muted">
        <div
          className="h-full rounded-full transition-all duration-700"
          style={{ width: `${pct}%`, backgroundImage: c.bar }}
        />
      </div>
    </div>
  );
}