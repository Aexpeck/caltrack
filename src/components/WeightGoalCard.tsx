import { Target, TrendingDown, TrendingUp, Minus } from "lucide-react";
import { useStore, type WeightGoalType } from "@/lib/store";
import { estimateWeightTimeline } from "@/lib/analytics";
import { Progress } from "@/components/ui/progress";

const TYPES: { id: WeightGoalType; label: string; icon: typeof Target }[] = [
  { id: "lose", label: "Lose Weight", icon: TrendingDown },
  { id: "gain", label: "Gain Weight", icon: TrendingUp },
  { id: "maintain", label: "Maintain", icon: Minus },
];

export function WeightGoalCard() {
  const { state, setWeightGoal } = useStore();
  const wg = state.weightGoal;
  const eta = estimateWeightTimeline(wg.currentWeight, wg.targetWeight, wg.weeklyGoal);
  const start = wg.currentWeight || state.profile.startingWeight;
  const progress =
    start && wg.targetWeight !== start
      ? Math.min(
          100,
          Math.max(
            0,
            Math.round((Math.abs(start - wg.currentWeight) / Math.abs(wg.targetWeight - start)) * 100),
          ),
        )
      : wg.currentWeight === wg.targetWeight
        ? 100
        : 0;

  return (
    <section className="rounded-3xl bg-card p-5 shadow-soft" aria-label="Weight goal tracking">
      <div className="mb-3 flex items-center gap-2">
        <div className="flex size-8 items-center justify-center rounded-xl bg-accent text-accent-foreground">
          <Target className="size-4" />
        </div>
        <h2 className="text-sm font-bold uppercase tracking-wider text-foreground">Weight Goal</h2>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {TYPES.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setWeightGoal({ type: id })}
            className={`flex flex-col items-center gap-1 rounded-xl px-2 py-2.5 text-[10px] font-bold transition-all ${
              wg.type === id
                ? "gradient-primary text-primary-foreground shadow-soft"
                : "bg-muted text-muted-foreground"
            }`}
          >
            <Icon className="size-4" />
            {label}
          </button>
        ))}
      </div>

      <div className="mt-4 grid grid-cols-3 gap-2">
        <label className="block">
          <span className="text-[10px] font-bold uppercase text-muted-foreground">Current (kg)</span>
          <input
            type="number"
            step="0.1"
            value={wg.currentWeight || ""}
            onChange={(e) => setWeightGoal({ currentWeight: parseFloat(e.target.value) || 0 })}
            className="mt-1 w-full rounded-xl border border-border bg-background px-2 py-2 text-sm font-bold tabular-nums"
          />
        </label>
        <label className="block">
          <span className="text-[10px] font-bold uppercase text-muted-foreground">Target (kg)</span>
          <input
            type="number"
            step="0.1"
            value={wg.targetWeight || ""}
            onChange={(e) => setWeightGoal({ targetWeight: parseFloat(e.target.value) || 0 })}
            className="mt-1 w-full rounded-xl border border-border bg-background px-2 py-2 text-sm font-bold tabular-nums"
          />
        </label>
        <label className="block">
          <span className="text-[10px] font-bold uppercase text-muted-foreground">Weekly (kg)</span>
          <input
            type="number"
            step="0.1"
            min="0.1"
            value={wg.weeklyGoal || ""}
            onChange={(e) => setWeightGoal({ weeklyGoal: parseFloat(e.target.value) || 0.5 })}
            className="mt-1 w-full rounded-xl border border-border bg-background px-2 py-2 text-sm font-bold tabular-nums"
          />
        </label>
      </div>

      <div className="mt-4">
        <div className="mb-1 flex justify-between text-xs font-semibold text-muted-foreground">
          <span>Progress</span>
          <span>{progress}%</span>
        </div>
        <Progress value={progress} className="h-2" />
        <p className="mt-2 text-xs text-muted-foreground">{eta.message}</p>
      </div>
    </section>
  );
}
