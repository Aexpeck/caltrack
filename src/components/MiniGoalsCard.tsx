import { Target } from "lucide-react";
import { useStore } from "@/lib/store";
import { getMiniGoals } from "@/lib/insights";

export function MiniGoalsCard() {
  const { state } = useStore();
  const goals = getMiniGoals(state);
  return (
    <div className="rounded-3xl bg-card p-5 shadow-soft">
      <h2 className="mb-3 flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-foreground">
        <Target className="size-4 text-primary" /> Mini Goals
      </h2>
      <div className="space-y-3">
        {goals.map((g) => (
          <div key={g.id}>
            <div className="mb-1 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span>{g.icon}</span>
                <span className="text-[13px] font-semibold text-foreground">{g.title}</span>
              </div>
              <span className="text-[11px] font-bold tabular-nums text-muted-foreground">{g.current}/{g.target} {g.unit}</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-muted">
              <div
                className={`h-full rounded-full transition-all duration-500 ${g.progress >= 100 ? "bg-primary" : "gradient-primary"}`}
                style={{ width: `${g.progress}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}