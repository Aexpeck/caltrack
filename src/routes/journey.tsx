import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import {
  Scale,
  Flame,
  Droplet,
  Trophy,
  TrendingUp,
  Target,
  Calendar,
  Plus,
  Heart,
  ChevronRight,
  Sparkles,
} from "lucide-react";
import { useStore } from "@/lib/store";
import { forecastGoal, getJourneyStats } from "@/lib/coach";
import { WeightGoalCard } from "@/components/WeightGoalCard";

export const Route = createFileRoute("/journey")({
  head: () => ({
    meta: [
      { title: "My Health Journey — CalTrack AI" },
      { name: "description", content: "Your full health journey: weight, calories, water, streaks, and goal forecast." },
    ],
  }),
  component: JourneyPage,
});

function JourneyPage() {
  const { state, logWeight, setProfile } = useStore();
  const stats = getJourneyStats(state);
  const forecast = forecastGoal(state);
  const [weightInput, setWeightInput] = useState("");
  const [goalInput, setGoalInput] = useState(String(state.profile.goalWeight || ""));

  function submitWeight(e: React.FormEvent) {
    e.preventDefault();
    const v = parseFloat(weightInput);
    if (!isNaN(v) && v > 0) {
      logWeight(v);
      setWeightInput("");
    }
  }

  function submitGoal(v: string) {
    const n = parseFloat(v);
    if (!isNaN(n) && n > 0) setProfile({ goalWeight: n });
  }

  const totalProgress = forecast?.progressPct ?? 0;

  return (
    <div className="animate-slide-up space-y-5 p-5 pt-8">
      <header>
        <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-primary">
          <Sparkles className="size-3.5" /> My Health Journey
        </div>
        <h1 className="text-2xl font-bold text-foreground">Every step counts</h1>
        <p className="text-sm text-muted-foreground">
          A timeline of your progress, goals, and milestones.
        </p>
      </header>

      {/* Goal Forecast hero */}
      <section className="relative overflow-hidden rounded-3xl gradient-hero p-5 text-primary-foreground shadow-glow">
        <div className="absolute -right-6 -top-6 size-32 rounded-full bg-white/10 blur-2xl animate-blob" />
        <div className="relative">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] opacity-90">
            Goal Forecast
          </p>
          <p className="mt-1 text-lg font-extrabold leading-tight">
            {forecast?.message ?? "Log your weight to unlock forecasting."}
          </p>

          <div className="mt-4 grid grid-cols-3 gap-2">
            <ForecastChip label="Current" value={`${stats.currentWeight.toFixed(1)}kg`} />
            <ForecastChip label="Goal" value={`${stats.goalWeight.toFixed(1)}kg`} />
            <ForecastChip
              label="Weekly Rate"
              value={forecast ? `${forecast.weeklyRate >= 0 ? "+" : ""}${forecast.weeklyRate.toFixed(2)}kg` : "—"}
            />
          </div>

          {/* Progress bar */}
          <div className="mt-4">
            <div className="mb-1 flex justify-between text-[10px] font-bold opacity-90">
              <span>Start {stats.startingWeight}kg</span>
              <span>{Math.round(totalProgress)}% to goal</span>
              <span>Goal {stats.goalWeight}kg</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-white/20">
              <div
                className="h-full rounded-full bg-white transition-all duration-700"
                style={{ width: `${totalProgress}%` }}
              />
            </div>
          </div>
        </div>
      </section>

      <WeightGoalCard />

      {/* Log weight & goal */}
      <section className="rounded-3xl bg-card p-5 shadow-soft">
        <h2 className="mb-3 text-sm font-bold uppercase tracking-wider text-muted-foreground">
          Update your numbers
        </h2>
        <form onSubmit={submitWeight} className="flex items-end gap-2">
          <div className="flex-1">
            <label className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
              Today's weight (kg)
            </label>
            <input
              type="number"
              step="0.1"
              value={weightInput}
              onChange={(e) => setWeightInput(e.target.value)}
              placeholder={`${stats.currentWeight.toFixed(1)}`}
              className="mt-1 w-full rounded-2xl border border-border bg-background px-3 py-2 text-sm font-bold tabular-nums text-foreground outline-none focus:border-primary"
            />
          </div>
          <button
            type="submit"
            className="flex h-10 items-center gap-1.5 rounded-2xl gradient-primary px-4 text-sm font-bold text-primary-foreground shadow-soft transition-transform active:scale-95"
          >
            <Plus className="size-4" /> Log
          </button>
        </form>
        <div className="mt-3">
          <label className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
            Goal weight (kg)
          </label>
          <input
            type="number"
            step="0.1"
            value={goalInput}
            onChange={(e) => {
              setGoalInput(e.target.value);
              submitGoal(e.target.value);
            }}
            className="mt-1 w-full rounded-2xl border border-border bg-background px-3 py-2 text-sm font-bold tabular-nums text-foreground outline-none focus:border-primary"
          />
        </div>
      </section>

      {/* All-time stats */}
      <section>
        <h2 className="mb-3 text-sm font-bold uppercase tracking-wider text-muted-foreground">
          All-time stats
        </h2>
        <div className="grid grid-cols-2 gap-2.5">
          <JourneyStat
            icon={Scale}
            label="Starting"
            value={`${stats.startingWeight.toFixed(1)}kg`}
            accent="text-[oklch(0.6_0.2_300)]"
          />
          <JourneyStat
            icon={Target}
            label="Goal"
            value={`${stats.goalWeight.toFixed(1)}kg`}
            accent="text-primary"
          />
          <JourneyStat
            icon={Flame}
            label="Calories Logged"
            value={`${(stats.totalCalories / 1000).toFixed(1)}k`}
            accent="text-[oklch(0.7_0.2_45)]"
          />
          <JourneyStat
            icon={Droplet}
            label="Water Logged"
            value={`${stats.totalWater}`}
            accent="text-[oklch(0.62_0.16_240)]"
          />
          <JourneyStat
            icon={Trophy}
            label="Longest Streak"
            value={`${stats.longestStreak}d`}
            accent="text-[oklch(0.55_0.2_55)]"
          />
          <JourneyStat
            icon={Heart}
            label="Best Score"
            value={`${stats.bestScore}`}
            accent="text-[oklch(0.65_0.2_25)]"
          />
        </div>
      </section>

      {/* Timeline */}
      <section className="rounded-3xl bg-card p-5 shadow-soft">
        <div className="mb-3 flex items-center gap-2">
          <div className="flex size-9 items-center justify-center rounded-xl gradient-primary text-primary-foreground">
            <Calendar className="size-4" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-foreground">Journey Timeline</h2>
            <p className="text-[11px] text-muted-foreground">Milestones along the way</p>
          </div>
        </div>
        <ol className="relative ml-4 border-l-2 border-dashed border-border">
          <TimelineItem
            color="bg-[oklch(0.6_0.2_300)]"
            title="Journey started"
            sub={stats.firstDate ? new Date(stats.firstDate).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }) : "Log your first meal to begin"}
          />
          {stats.startingWeight !== stats.currentWeight && (
            <TimelineItem
              color="bg-[oklch(0.62_0.16_240)]"
              title={`Weight: ${stats.startingWeight}kg → ${stats.currentWeight.toFixed(1)}kg`}
              sub={`${Math.abs(stats.currentWeight - stats.startingWeight).toFixed(1)}kg ${stats.currentWeight < stats.startingWeight ? "lost" : "gained"}`}
            />
          )}
          {stats.longestStreak >= 3 && (
            <TimelineItem
              color="bg-[oklch(0.55_0.2_55)]"
              title={`${stats.longestStreak}-day logging streak`}
              sub="Consistency milestone reached"
            />
          )}
          {stats.bestScore >= 70 && (
            <TimelineItem
              color="bg-[oklch(0.74_0.17_152)]"
              title={`Hit a ${stats.bestScore} health score`}
              sub="Your personal best"
            />
          )}
          <TimelineItem
            color="gradient-primary"
            title={`Goal: ${stats.goalWeight}kg`}
            sub={forecast?.weeksToGoal != null && forecast.weeksToGoal > 0
              ? `Estimated in ~${Math.round(forecast.weeksToGoal)} weeks`
              : "Keep logging to forecast your ETA"}
            isGoal
          />
        </ol>
      </section>

      <Link
        to="/coach"
        className="flex items-center justify-between rounded-3xl bg-card p-4 shadow-soft transition-transform active:scale-[0.98]"
      >
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-2xl gradient-primary text-primary-foreground">
            <TrendingUp className="size-5" />
          </div>
          <div>
            <p className="text-sm font-bold text-foreground">Back to AI Coach</p>
            <p className="text-xs text-muted-foreground">Insights, daily report & meal picks</p>
          </div>
        </div>
        <ChevronRight className="size-5 text-muted-foreground" />
      </Link>
    </div>
  );
}

function ForecastChip({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-white/15 p-2.5 backdrop-blur">
      <p className="text-[10px] font-bold uppercase tracking-wider opacity-80">{label}</p>
      <p className="text-base font-extrabold tabular-nums">{value}</p>
    </div>
  );
}

function JourneyStat({
  icon: Icon,
  label,
  value,
  accent,
}: {
  icon: any;
  label: string;
  value: string;
  accent: string;
}) {
  return (
    <div className="rounded-2xl bg-card p-3 shadow-soft transition-transform hover:-translate-y-0.5">
      <div className={`flex size-9 items-center justify-center rounded-xl bg-muted ${accent}`}>
        <Icon className="size-4" />
      </div>
      <p className="mt-2 text-xl font-extrabold tabular-nums text-foreground leading-tight">
        {value}
      </p>
      <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
        {label}
      </p>
    </div>
  );
}

function TimelineItem({
  color,
  title,
  sub,
  isGoal,
}: {
  color: string;
  title: string;
  sub: string;
  isGoal?: boolean;
}) {
  return (
    <li className="mb-4 ml-4">
      <span
        className={`absolute -left-[7px] flex size-3 items-center justify-center rounded-full ${color} ring-4 ring-background`}
      />
      <p className={`text-sm font-bold ${isGoal ? "text-primary" : "text-foreground"}`}>{title}</p>
      <p className="text-[11px] text-muted-foreground">{sub}</p>
    </li>
  );
}
