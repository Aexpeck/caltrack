import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { TrendingUp, TrendingDown, Scale, Ruler, Activity, Plus } from "lucide-react";
import { toast } from "sonner";
import { useStore } from "@/lib/store";
import {
  calculateBMI,
  bmiCategory,
  weeklyAverages,
  weightSeries,
  calculateHealthScore,
  scoreLabel,
} from "@/lib/health";
import { HealthRing } from "@/components/HealthRing";

export const Route = createFileRoute("/progress")({
  head: () => ({
    meta: [
      { title: "Progress — CalTrack AI" },
      { name: "description", content: "Weekly trends, weight tracking, and BMI." },
    ],
  }),
  component: Progress,
});

function Progress() {
  const { state, logWeight, setProfile } = useStore();
  const [weightInput, setWeightInput] = useState("");
  const weekly = weeklyAverages(state);
  const series = weightSeries(state);
  const todayScore = calculateHealthScore(state, weekly.daily[weekly.daily.length - 1].date);

  const current = state.weights.length > 0 ? state.weights[state.weights.length - 1].weight : 0;
  const starting = state.profile.startingWeight || current;
  const change = current ? +(current - starting).toFixed(1) : 0;
  const bmi = current ? calculateBMI(state.profile.heightCm, current) : 0;
  const bmiMeta = bmiCategory(bmi || 0);

  function handleLogWeight() {
    const w = parseFloat(weightInput);
    if (!w || w < 20 || w > 400) {
      toast.error("Enter a valid weight in kg");
      return;
    }
    logWeight(w);
    setWeightInput("");
    toast.success("Weight logged");
  }

  return (
    <div className="animate-slide-up space-y-5 p-5 pt-8">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Progress</h1>
        <p className="text-sm text-muted-foreground">7-day trends, weight & BMI</p>
      </div>

      {/* Weekly health score header */}
      <div className="flex items-center gap-4 rounded-3xl bg-card p-5 shadow-elevated">
        <HealthRing score={weekly.avgScore} size={110} />
        <div className="flex-1">
          <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
            7-Day Avg
          </p>
          <p className="text-lg font-bold text-foreground">{scoreLabel(weekly.avgScore).label}</p>
          <p className="mt-1 text-xs text-muted-foreground">
            Today: <span className="font-bold text-foreground">{todayScore}</span>
          </p>
        </div>
      </div>

      {/* Weekly stats */}
      <div className="grid grid-cols-3 gap-2">
        <Stat label="Avg kcal" value={weekly.avgCalories} />
        <Stat label="Avg protein" value={`${weekly.avgProtein}g`} />
        <Stat label="Avg water" value={`${weekly.avgWater}`} />
      </div>

      {/* Calories chart */}
      <ChartCard title="Calories — last 7 days">
        <ResponsiveContainer width="100%" height={160}>
          <BarChart data={weekly.daily}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
            <XAxis dataKey="day" stroke="var(--color-muted-foreground)" fontSize={11} tickLine={false} axisLine={false} />
            <YAxis stroke="var(--color-muted-foreground)" fontSize={11} tickLine={false} axisLine={false} width={32} />
            <Tooltip
              contentStyle={{
                background: "var(--color-card)",
                border: "1px solid var(--color-border)",
                borderRadius: 12,
                fontSize: 12,
              }}
            />
            <Bar dataKey="calories" fill="oklch(0.74 0.17 152)" radius={[8, 8, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>

      {/* Protein + Water */}
      <ChartCard title="Protein & Water">
        <ResponsiveContainer width="100%" height={160}>
          <LineChart data={weekly.daily}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
            <XAxis dataKey="day" stroke="var(--color-muted-foreground)" fontSize={11} tickLine={false} axisLine={false} />
            <YAxis stroke="var(--color-muted-foreground)" fontSize={11} tickLine={false} axisLine={false} width={28} />
            <Tooltip
              contentStyle={{
                background: "var(--color-card)",
                border: "1px solid var(--color-border)",
                borderRadius: 12,
                fontSize: 12,
              }}
            />
            <Line type="monotone" dataKey="protein" stroke="oklch(0.68 0.18 25)" strokeWidth={2.5} dot={{ r: 3 }} />
            <Line type="monotone" dataKey="water" stroke="oklch(0.72 0.13 230)" strokeWidth={2.5} dot={{ r: 3 }} />
          </LineChart>
        </ResponsiveContainer>
        <Legend swatches={[
          { color: "oklch(0.68 0.18 25)", label: "Protein (g)" },
          { color: "oklch(0.72 0.13 230)", label: "Water (glasses)" },
        ]} />
      </ChartCard>

      {/* Health score trend */}
      <ChartCard title="Health Score Trend">
        <ResponsiveContainer width="100%" height={140}>
          <AreaChart data={weekly.daily}>
            <defs>
              <linearGradient id="scoreFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="oklch(0.74 0.17 152)" stopOpacity={0.5} />
                <stop offset="100%" stopColor="oklch(0.74 0.17 152)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <XAxis dataKey="day" stroke="var(--color-muted-foreground)" fontSize={11} tickLine={false} axisLine={false} />
            <YAxis domain={[0, 100]} stroke="var(--color-muted-foreground)" fontSize={11} tickLine={false} axisLine={false} width={28} />
            <Tooltip
              contentStyle={{
                background: "var(--color-card)",
                border: "1px solid var(--color-border)",
                borderRadius: 12,
                fontSize: 12,
              }}
            />
            <Area type="monotone" dataKey="score" stroke="oklch(0.74 0.17 152)" strokeWidth={2.5} fill="url(#scoreFill)" />
          </AreaChart>
        </ResponsiveContainer>
      </ChartCard>

      {/* Weight tracking */}
      <div className="rounded-3xl bg-card p-5 shadow-soft">
        <div className="mb-3 flex items-center gap-2">
          <div className="flex size-8 items-center justify-center rounded-xl bg-accent text-accent-foreground">
            <Scale className="size-4" />
          </div>
          <h2 className="text-sm font-bold uppercase tracking-wider text-foreground">
            Weight Tracking
          </h2>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <WeightStat label="Current" value={current ? `${current} kg` : "—"} />
          <WeightStat label="Starting" value={starting ? `${starting} kg` : "—"} />
          <WeightStat label="Goal" value={`${state.profile.goalWeight} kg`} />
          <WeightStat
            label="Change"
            value={current ? `${change > 0 ? "+" : ""}${change} kg` : "—"}
            trend={change}
          />
        </div>

        <div className="mt-4 flex gap-2">
          <input
            type="number"
            step="0.1"
            value={weightInput}
            onChange={(e) => setWeightInput(e.target.value)}
            placeholder="Log today's weight (kg)"
            className="flex-1 rounded-xl border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-primary"
          />
          <button
            onClick={handleLogWeight}
            className="flex items-center gap-1 rounded-xl gradient-primary px-4 text-sm font-bold text-primary-foreground shadow-soft"
          >
            <Plus className="size-4" /> Log
          </button>
        </div>

        {series.length === 0 ? (
          <EmptyMini text="No weight data yet. Log your first weight above." />
        ) : (
          <div className="mt-4">
            <ResponsiveContainer width="100%" height={140}>
              <LineChart data={series}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
                <XAxis dataKey="label" stroke="var(--color-muted-foreground)" fontSize={10} tickLine={false} axisLine={false} interval={Math.floor(series.length / 5)} />
                <YAxis domain={["dataMin - 1", "dataMax + 1"]} stroke="var(--color-muted-foreground)" fontSize={11} tickLine={false} axisLine={false} width={32} />
                <Tooltip
                  contentStyle={{
                    background: "var(--color-card)",
                    border: "1px solid var(--color-border)",
                    borderRadius: 12,
                    fontSize: 12,
                  }}
                />
                <Line type="monotone" dataKey="weight" stroke="oklch(0.74 0.17 152)" strokeWidth={2.5} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* BMI */}
      <div className="rounded-3xl bg-card p-5 shadow-soft">
        <div className="mb-3 flex items-center gap-2">
          <div className="flex size-8 items-center justify-center rounded-xl bg-accent text-accent-foreground">
            <Ruler className="size-4" />
          </div>
          <h2 className="text-sm font-bold uppercase tracking-wider text-foreground">BMI</h2>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <label className="block">
            <span className="text-xs font-semibold text-muted-foreground">Height (cm)</span>
            <input
              type="number"
              value={state.profile.heightCm}
              onChange={(e) => setProfile({ heightCm: parseFloat(e.target.value) || 0 })}
              className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary"
            />
          </label>
          <label className="block">
            <span className="text-xs font-semibold text-muted-foreground">Goal weight (kg)</span>
            <input
              type="number"
              value={state.profile.goalWeight}
              onChange={(e) => setProfile({ goalWeight: parseFloat(e.target.value) || 0 })}
              className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary"
            />
          </label>
        </div>

        {current ? (
          <div className="mt-4">
            <div className="flex items-end justify-between">
              <div>
                <p className="text-3xl font-bold tabular-nums text-foreground">{bmi.toFixed(1)}</p>
                <p className={`text-sm font-bold ${bmiMeta.tone}`}>{bmiMeta.label}</p>
              </div>
              <Activity className="size-6 text-muted-foreground" />
            </div>
            <div className="relative mt-4 h-3 overflow-hidden rounded-full">
              <div
                className="absolute inset-0 rounded-full"
                style={{
                  background:
                    "linear-gradient(to right, oklch(0.72 0.13 230) 0%, oklch(0.72 0.13 230) 17%, oklch(0.74 0.17 152) 17%, oklch(0.74 0.17 152) 42%, oklch(0.78 0.16 75) 42%, oklch(0.78 0.16 75) 62%, oklch(0.62 0.22 25) 62%, oklch(0.62 0.22 25) 100%)",
                }}
              />
              <div
                className="absolute top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-foreground shadow-elevated"
                style={{ left: `${bmiMeta.pct}%` }}
              />
            </div>
            <div className="mt-1 flex justify-between text-[10px] font-semibold text-muted-foreground">
              <span>Under</span>
              <span>Normal</span>
              <span>Over</span>
              <span>Obese</span>
            </div>
          </div>
        ) : (
          <EmptyMini text="Log a weight to see your BMI." />
        )}
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-2xl bg-card p-3 text-center shadow-soft">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1 text-base font-bold tabular-nums text-foreground">{value}</p>
    </div>
  );
}

function WeightStat({ label, value, trend }: { label: string; value: string; trend?: number }) {
  const TrendIcon = trend === undefined ? null : trend > 0 ? TrendingUp : TrendingDown;
  return (
    <div className="rounded-xl bg-muted/40 p-3">
      <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">{label}</p>
      <div className="mt-1 flex items-center gap-1">
        <span className="text-lg font-bold tabular-nums text-foreground">{value}</span>
        {TrendIcon && trend !== 0 && (
          <TrendIcon className={`size-4 ${trend! > 0 ? "text-destructive" : "text-primary"}`} />
        )}
      </div>
    </div>
  );
}

function ChartCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-3xl bg-card p-5 shadow-soft">
      <h2 className="mb-3 text-sm font-bold uppercase tracking-wider text-foreground">{title}</h2>
      {children}
    </div>
  );
}

function Legend({ swatches }: { swatches: { color: string; label: string }[] }) {
  return (
    <div className="mt-2 flex flex-wrap gap-3">
      {swatches.map((s) => (
        <div key={s.label} className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <span className="size-2.5 rounded-full" style={{ background: s.color }} />
          {s.label}
        </div>
      ))}
    </div>
  );
}

function EmptyMini({ text }: { text: string }) {
  return <p className="mt-4 rounded-xl bg-muted/40 p-4 text-center text-xs text-muted-foreground">{text}</p>;
}
