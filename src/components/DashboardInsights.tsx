import { Sparkles } from "lucide-react";
import { useStore } from "@/lib/store";
import { getDashboardStats, getIntelligentInsights } from "@/lib/dashboard-insights";
import { Progress } from "@/components/ui/progress";

export function DashboardInsights() {
  const { state } = useStore();
  const stats = getDashboardStats(state);
  const insights = getIntelligentInsights(state);

  return (
    <section className="rounded-3xl bg-card p-5 shadow-elevated" aria-label="Today's insights">
      <div className="mb-4 flex items-center gap-2">
        <div className="flex size-8 items-center justify-center rounded-xl gradient-primary text-primary-foreground">
          <Sparkles className="size-4" />
        </div>
        <h2 className="text-sm font-bold uppercase tracking-wider text-foreground">Today&apos;s Insights</h2>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <InsightTile label="Consumed" value={`${stats.caloriesConsumed}`} unit="kcal" large />
        <InsightTile label="Remaining" value={`${stats.caloriesRemaining}`} unit="kcal" large />
        <InsightTile label="Foods logged" value={String(stats.foodsLogged)} unit="items" />
        <InsightTile label="Meals logged" value={String(stats.mealsLogged)} unit="meals" />
      </div>

      <div className="mt-4">
        <div className="mb-1.5 flex justify-between text-xs font-semibold">
          <span className="text-muted-foreground">Daily goal</span>
          <span className="tabular-nums text-foreground">{stats.goalPercent}%</span>
        </div>
        <Progress value={stats.goalPercent} className="h-2.5" aria-valuenow={stats.goalPercent} />
      </div>

      <ul className="mt-4 space-y-2">
        {insights.map((text) => (
          <li
            key={text}
            className="rounded-xl bg-muted/50 px-3 py-2 text-[13px] font-medium text-foreground"
          >
            {text}
          </li>
        ))}
      </ul>
    </section>
  );
}

function InsightTile({
  label,
  value,
  unit,
  large,
}: {
  label: string;
  value: string;
  unit: string;
  large?: boolean;
}) {
  return (
    <div className="rounded-2xl bg-muted/40 p-3">
      <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">{label}</p>
      <p className={`mt-0.5 font-extrabold tabular-nums text-foreground ${large ? "text-2xl" : "text-lg"}`}>
        {value}
      </p>
      <p className="text-[10px] text-muted-foreground">{unit}</p>
    </div>
  );
}
