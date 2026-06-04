import { Droplet, Plus, Minus } from "lucide-react";
import { useCountUp } from "@/hooks/useCountUp";

interface Props {
  current: number;
  goal: number;
  onAdd: (delta: number) => void;
}

function statusOf(pct: number) {
  if (pct >= 1) return { label: "Excellent", tone: "text-[oklch(0.74_0.17_152)]" };
  if (pct >= 0.6) return { label: "Good", tone: "text-[oklch(0.62_0.18_240)]" };
  return { label: "Needs Improvement", tone: "text-[oklch(0.7_0.2_45)]" };
}

export function WaterCard({ current, goal, onAdd }: Props) {
  const pct = goal > 0 ? Math.min(1, current / goal) : 0;
  const status = statusOf(pct);
  const animCurrent = useCountUp(current);
  const fillHeight = `${Math.max(6, pct * 100)}%`;

  return (
    <div className="relative overflow-hidden rounded-3xl bg-card p-5 shadow-soft">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <div className="flex size-9 items-center justify-center rounded-xl bg-[oklch(0.72_0.13_230/0.15)] text-[oklch(0.62_0.16_240)]">
              <Droplet className="size-4" />
            </div>
            <div>
              <p className="text-sm font-bold text-foreground">Hydration</p>
              <p className={`text-[11px] font-semibold ${status.tone}`}>{status.label}</p>
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-1">
            <span className="text-3xl font-extrabold tabular-nums text-foreground">
              {Math.round(animCurrent)}
            </span>
            <span className="text-xs text-muted-foreground">/ {goal} glasses</span>
          </div>
          <div className="mt-3 flex items-center gap-2">
            <button
              onClick={() => onAdd(-1)}
              className="flex size-9 items-center justify-center rounded-full bg-muted text-foreground transition-transform active:scale-90"
              aria-label="Remove glass"
            >
              <Minus className="size-4" />
            </button>
            <button
              onClick={() => onAdd(1)}
              className="flex h-9 flex-1 items-center justify-center gap-1.5 rounded-full gradient-water px-3 text-xs font-bold text-white shadow-soft transition-transform active:scale-95"
            >
              <Plus className="size-4" /> Add a glass
            </button>
          </div>
        </div>

        {/* Animated glass */}
        <div className="relative h-28 w-20 shrink-0 overflow-hidden rounded-b-3xl rounded-t-xl border-2 border-[oklch(0.72_0.13_230/0.35)] bg-[oklch(0.72_0.13_230/0.08)]">
          <div
            className="absolute inset-x-0 bottom-0 transition-[height] duration-700 ease-out"
            style={{ height: fillHeight }}
          >
            <div className="absolute inset-0 gradient-water" />
            {/* Wave SVG */}
            <svg
              className="absolute -top-3 left-1/2 h-6 w-[200%] animate-wave"
              viewBox="0 0 200 20"
              preserveAspectRatio="none"
            >
              <path
                d="M0 10 Q 25 0 50 10 T 100 10 T 150 10 T 200 10 V20 H0 Z"
                fill="oklch(0.72 0.13 230)"
                opacity="0.9"
              />
            </svg>
            <svg
              className="absolute -top-2 left-1/2 h-5 w-[200%] animate-wave"
              viewBox="0 0 200 20"
              preserveAspectRatio="none"
              style={{ animationDuration: "5s", animationDirection: "reverse" }}
            >
              <path
                d="M0 10 Q 25 0 50 10 T 100 10 T 150 10 T 200 10 V20 H0 Z"
                fill="oklch(0.85 0.1 220)"
                opacity="0.5"
              />
            </svg>
          </div>
          <div className="absolute inset-x-0 bottom-1 text-center text-[10px] font-bold text-foreground/80">
            {Math.round(pct * 100)}%
          </div>
        </div>
      </div>

      <div className="mt-3 flex gap-1">
        {Array.from({ length: goal }).map((_, i) => (
          <div
            key={i}
            className={`h-1.5 flex-1 rounded-full transition-colors ${
              i < current ? "bg-[oklch(0.72_0.13_230)]" : "bg-muted"
            }`}
          />
        ))}
      </div>
    </div>
  );
}