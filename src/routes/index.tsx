import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Droplet,
  Plus,
  Sparkles,
  Sun,
  Sunrise,
  Moon,
  Flame,
  BarChart3,
  ChevronRight,
  Activity,
  Trophy,
  Utensils,
  TrendingUp,
  Scale,
  Heart,
} from "lucide-react";
import { useStore, todayKey, totalsForDate } from "@/lib/store";
import { generateNotifications } from "@/lib/coach";
import { CalorieRing } from "@/components/CalorieRing";
import { MacroCard } from "@/components/MacroCard";
import { WaterCard } from "@/components/WaterCard";
import { HeroStat } from "@/components/HeroStat";
import { StatTile } from "@/components/StatTile";
import { AICoachCard } from "@/components/AICoachCard";
import { CheckInCard } from "@/components/CheckInCard";
import { MiniGoalsCard } from "@/components/MiniGoalsCard";
import { ShareProgressCard } from "@/components/ShareProgressCard";
import { TopAchievement } from "@/components/TopAchievement";
import { DashboardInsights } from "@/components/DashboardInsights";
import {
  calculateHealthScore,
  getStreaks,
  getBadges,
  generateCoachPremium,
  lastNDates,
  dayTotals,
} from "@/lib/health";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Dashboard — CalTrack AI" },
      { name: "description", content: "Your daily calorie, macro, and wellness overview." },
    ],
  }),
  component: Dashboard,
});

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return { text: "Good morning", icon: Sunrise };
  if (h < 18) return { text: "Good afternoon", icon: Sun };
  return { text: "Good evening", icon: Moon };
}

function Dashboard() {
  const { state, addWater } = useStore();
  const date = todayKey();
  const totals = totalsForDate(state.entries, date);
  const water = state.water[date] ?? 0;
  const greeting = getGreeting();
  const Icon = greeting.icon;
  const name = state.profile.name || "Athlete";

  const score = calculateHealthScore(state, date);
  const streaks = getStreaks(state);
  const badges = getBadges(state);
  const coach = generateCoachPremium(state);
  const notifications = generateNotifications(state);

  const calRemaining = Math.max(0, state.goals.calories - totals.calories);

  // Your Progress aggregates (last 7 days)
  const last7 = lastNDates(7);
  const mealsLogged = state.entries.filter((e) => last7.includes(e.date)).length;
  const caloriesTracked = last7.reduce(
    (a, d) => a + dayTotals(state.entries, d).calories,
    0,
  );
  const waterConsumed = last7.reduce((a, d) => a + (state.water[d] ?? 0), 0);
  const sortedWeights = [...state.weights].sort((a, b) => a.date.localeCompare(b.date));
  const weightChange =
    sortedWeights.length >= 2
      ? sortedWeights[sortedWeights.length - 1].weight - sortedWeights[0].weight
      : 0;
  const scoresWeek = last7.map((d) => calculateHealthScore(state, d));
  const scoreFirst = scoresWeek.slice(0, 3).reduce((a, b) => a + b, 0) / 3 || 0;
  const scoreLast = scoresWeek.slice(-3).reduce((a, b) => a + b, 0) / 3 || 0;
  const scoreDelta = Math.round(scoreLast - scoreFirst);

  return (
    <div className="animate-slide-up space-y-5 p-5 pt-8">
      {/* Header */}
      <header className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
            <Icon className="size-3.5" /> {greeting.text}
          </div>
          <h1 className="text-2xl font-bold text-foreground">Hello, {name}</h1>
        </div>
        <div className="flex size-11 items-center justify-center rounded-2xl gradient-primary shadow-glow">
          <Sparkles className="size-5 text-primary-foreground" />
        </div>
      </header>

      {/* Premium hero — gradient stat cards */}
      <div className="grid grid-cols-2 gap-2.5">
        <HeroStat
          variant="score"
          icon={Activity}
          label="Health Score"
          value={`${score}`}
          sub="out of 100"
        />
        <HeroStat
          variant="calories"
          icon={Flame}
          label="Calories Left"
          value={calRemaining.toLocaleString()}
          sub={`of ${state.goals.calories.toLocaleString()} kcal`}
        />
        <HeroStat
          variant="water"
          icon={Droplet}
          label="Water"
          value={`${water}/${state.goals.water}`}
          sub="glasses today"
        />
        <HeroStat
          variant="streak"
          icon={Trophy}
          label="Streak"
          value={`${streaks.logging}d`}
          sub="logging streak"
        />
      </div>

      {/* Top achievement */}
      <TopAchievement />

      <DashboardInsights />

      {/* Calorie ring */}
      <div className="rounded-3xl bg-card p-6 shadow-elevated">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Today
            </p>
            <p className="text-sm font-bold text-foreground">
              {new Date().toLocaleDateString("en-US", {
                weekday: "long",
                month: "short",
                day: "numeric",
              })}
            </p>
          </div>
          <Link
            to="/add"
            className="flex items-center gap-1 rounded-full gradient-primary px-3 py-1.5 text-xs font-bold text-primary-foreground shadow-soft transition-transform active:scale-95"
          >
            <Plus className="size-3.5" /> Log
          </Link>
        </div>
        <div className="flex flex-col items-center">
          <CalorieRing consumed={totals.calories} goal={state.goals.calories} />
        </div>
      </div>

      {/* Macros */}
      <div>
        <h2 className="mb-3 text-sm font-bold uppercase tracking-wider text-muted-foreground">
          Macros
        </h2>
        <div className="flex gap-3">
          <MacroCard
            label="Protein"
            current={totals.protein}
            target={state.goals.protein}
            color="protein"
          />
          <MacroCard
            label="Carbs"
            current={totals.carbs}
            target={state.goals.carbs}
            color="carbs"
          />
          <MacroCard label="Fat" current={totals.fat} target={state.goals.fat} color="fat" />
        </div>
      </div>

      {/* Water — premium animated card */}
      <WaterCard current={water} goal={state.goals.water} onAdd={addWater} />

      {/* Daily check-in */}
      <CheckInCard />

      {/* Mini goals */}
      <MiniGoalsCard />

      {/* Your Progress */}
      <div>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-bold uppercase tracking-wider text-muted-foreground">
            Your Progress
          </h2>
          <span className="text-[10px] font-semibold text-muted-foreground">Last 7 days</span>
        </div>
        <div className="grid grid-cols-3 gap-2">
          <StatTile
            icon={Scale}
            label="Weight"
            value={
              weightChange === 0
                ? "—"
                : `${weightChange > 0 ? "+" : ""}${weightChange.toFixed(1)}kg`
            }
            delta={weightChange === 0 ? undefined : "7d"}
            deltaTone={weightChange < 0 ? "up" : weightChange > 0 ? "down" : "flat"}
            accent="text-[oklch(0.6_0.2_300)]"
          />
          <StatTile
            icon={Flame}
            label="Calories"
            value={`${(caloriesTracked / 1000).toFixed(1)}k`}
            delta="tracked"
            accent="text-primary"
          />
          <StatTile
            icon={Utensils}
            label="Meals"
            value={`${mealsLogged}`}
            delta="logged"
            accent="text-[oklch(0.7_0.2_45)]"
          />
          <StatTile
            icon={Droplet}
            label="Water"
            value={`${waterConsumed}`}
            delta="glasses"
            accent="text-[oklch(0.62_0.16_240)]"
          />
          <StatTile
            icon={Heart}
            label="Avg Score"
            value={`${Math.round(scoresWeek.reduce((a, b) => a + b, 0) / 7)}`}
            delta={`${scoreDelta >= 0 ? "+" : ""}${scoreDelta}`}
            deltaTone={scoreDelta >= 0 ? "up" : "down"}
            accent="text-[oklch(0.65_0.2_25)]"
          />
          <StatTile
            icon={TrendingUp}
            label="Best Streak"
            value={`${Math.max(streaks.logging, streaks.water, streaks.calorie)}d`}
            delta="active"
            accent="text-primary"
          />
        </div>
      </div>

      {/* Streaks */}
      <div className="rounded-3xl bg-card p-5 shadow-soft">
        <h2 className="mb-3 text-sm font-bold uppercase tracking-wider text-foreground">
          Streaks & Achievements
        </h2>
        <div className="grid grid-cols-3 gap-2">
          <StreakPill emoji="🔥" label="Logging" days={streaks.logging} />
          <StreakPill emoji="💧" label="Hydration" days={streaks.water} />
          <StreakPill emoji="🍽️" label="Calorie" days={streaks.calorie} />
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2">
          {badges.map((b) => (
            <div
              key={b.id}
              className={`flex items-center gap-2 rounded-2xl p-3 transition-all ${
                b.unlocked ? "bg-accent" : "bg-muted/40 opacity-60"
              }`}
            >
              <span className="text-2xl">{b.unlocked ? b.icon : "🔒"}</span>
              <div className="min-w-0">
                <p className="truncate text-xs font-bold text-foreground">{b.label}</p>
                <p className="truncate text-[10px] text-muted-foreground">{b.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* AI Coach — premium */}
      <AICoachCard
        recommendation={coach.recommendation}
        weeklyInsight={coach.weeklyInsight}
        nutritionTip={coach.nutritionTip}
      />

      {/* Share progress */}
      <ShareProgressCard />

      {/* Smart Notifications */}
      {notifications.length > 0 && (
        <div className="rounded-3xl bg-card p-5 shadow-soft">
          <h2 className="mb-3 text-sm font-bold uppercase tracking-wider text-muted-foreground">
            Smart Notifications
          </h2>
          <div className="space-y-2">
            {notifications.map((n) => {
              const toneBg =
                n.tone === "warning"
                  ? "bg-[oklch(0.78_0.16_55/0.12)]"
                  : n.tone === "positive"
                  ? "bg-[oklch(0.74_0.17_152/0.12)]"
                  : "bg-muted/40";
              const Inner = (
                <div className={`flex items-center gap-3 rounded-2xl p-3 ${toneBg}`}>
                  <span className="text-xl">{n.icon}</span>
                  <p className="flex-1 text-[13px] font-medium text-foreground">{n.text}</p>
                  {n.to && <ChevronRight className="size-4 text-muted-foreground" />}
                </div>
              );
              return n.to ? (
                <Link key={n.id} to={n.to as any} className="block">
                  {Inner}
                </Link>
              ) : (
                <div key={n.id}>{Inner}</div>
              );
            })}
          </div>
        </div>
      )}

      {/* Coach + Journey shortcuts */}
      <div className="grid grid-cols-2 gap-2.5">
        <Link
          to="/coach"
          className="relative overflow-hidden rounded-3xl gradient-coach p-4 text-white shadow-glow transition-transform active:scale-[0.97]"
        >
          <div className="absolute -right-4 -top-4 size-16 rounded-full bg-white/15 blur-xl" />
          <Sparkles className="size-5" />
          <p className="mt-2 text-sm font-extrabold">AI Coach</p>
          <p className="text-[11px] opacity-90">Insights & meal picks</p>
        </Link>
        <Link
          to="/journey"
          className="relative overflow-hidden rounded-3xl gradient-streak p-4 text-white shadow-soft transition-transform active:scale-[0.97]"
        >
          <div className="absolute -right-4 -top-4 size-16 rounded-full bg-white/15 blur-xl" />
          <Trophy className="size-5" />
          <p className="mt-2 text-sm font-extrabold">My Journey</p>
          <p className="text-[11px] opacity-90">Goal forecast & stats</p>
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-2.5">
        <Link
          to="/analytics"
          className="flex items-center justify-between rounded-3xl bg-card p-4 shadow-soft transition-transform active:scale-[0.98]"
        >
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-2xl gradient-primary text-primary-foreground">
              <BarChart3 className="size-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-foreground">Weekly Analytics</p>
              <p className="text-xs text-muted-foreground">7-day trends, macros & water</p>
            </div>
          </div>
          <ChevronRight className="size-5 text-muted-foreground" />
        </Link>
        <Link
          to="/progress"
          className="flex items-center justify-between rounded-3xl bg-card p-4 shadow-soft transition-transform active:scale-[0.98]"
        >
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-2xl bg-muted text-foreground">
              <Scale className="size-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-foreground">Weight & BMI</p>
              <p className="text-xs text-muted-foreground">Charts and body metrics</p>
            </div>
          </div>
          <ChevronRight className="size-5 text-muted-foreground" />
        </Link>
      </div>
    </div>
  );
}

function StreakPill({ emoji, label, days }: { emoji: string; label: string; days: number }) {
  return (
    <div className="flex flex-col items-center rounded-2xl bg-muted/40 p-3">
      <span className="text-2xl">{emoji}</span>
      <span className="mt-1 text-lg font-extrabold tabular-nums text-foreground">{days}</span>
      <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
        {label}
      </span>
    </div>
  );
}
