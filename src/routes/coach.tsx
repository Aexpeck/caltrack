import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Sparkles,
  Brain,
  CheckCircle2,
  AlertTriangle,
  Target,
  Flame,
  Droplet,
  Beef,
  ArrowRight,
  TrendingUp,
  Trophy,
  Lock,
  ChevronRight,
} from "lucide-react";
import { useStore, todayKey } from "@/lib/store";
import {
  generateInsights,
  generateDailyReport,
  generateMealSuggestions,
  generateWeeklyReview,
  getAchievements,
} from "@/lib/coach";

export const Route = createFileRoute("/coach")({
  head: () => ({
    meta: [
      { title: "AI Coach — CalTrack AI" },
      { name: "description", content: "Personalized AI health coaching, daily report, smart meal suggestions, and weekly review." },
    ],
  }),
  component: CoachPage,
});

const toneStyle = {
  positive: "bg-[oklch(0.74_0.17_152/0.12)] text-[oklch(0.45_0.17_152)] border-[oklch(0.74_0.17_152/0.3)]",
  warning: "bg-[oklch(0.78_0.16_55/0.12)] text-[oklch(0.55_0.18_55)] border-[oklch(0.78_0.16_55/0.3)]",
  tip: "bg-[oklch(0.7_0.18_300/0.12)] text-[oklch(0.5_0.2_300)] border-[oklch(0.7_0.18_300/0.3)]",
  info: "bg-[oklch(0.72_0.13_230/0.12)] text-[oklch(0.5_0.16_240)] border-[oklch(0.72_0.13_230/0.3)]",
} as const;

const toneIcon = {
  positive: CheckCircle2,
  warning: AlertTriangle,
  tip: Sparkles,
  info: Brain,
} as const;

function CoachPage() {
  const { state } = useStore();
  const date = todayKey();
  const insights = generateInsights(state);
  const report = generateDailyReport(state, date);
  const meals = generateMealSuggestions(state, date);
  const review = generateWeeklyReview(state);
  const achievements = getAchievements(state);
  const unlocked = achievements.filter((a) => a.unlocked).length;

  return (
    <div className="animate-slide-up space-y-5 p-5 pt-8">
      <header>
        <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-primary">
          <Sparkles className="size-3.5" /> Personal AI Coach
        </div>
        <h1 className="text-2xl font-bold text-foreground">Your daily coach</h1>
        <p className="text-sm text-muted-foreground">
          Smart insights drawn from your nutrition, hydration & weight trends.
        </p>
      </header>

      {/* Insights */}
      <section>
        <h2 className="mb-3 text-sm font-bold uppercase tracking-wider text-muted-foreground">
          AI Insights
        </h2>
        <div className="space-y-2">
          {insights.map((ins) => {
            const Icon = toneIcon[ins.kind];
            return (
              <div
                key={ins.id}
                className={`flex gap-3 rounded-2xl border p-3 shadow-soft ${toneStyle[ins.kind]}`}
              >
                <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-white/60 backdrop-blur">
                  <Icon className="size-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold">{ins.title}</p>
                  <p className="text-[13px] leading-snug">{ins.text}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Daily Report */}
      <section className="relative overflow-hidden rounded-3xl gradient-coach p-5 text-white shadow-glow">
        <div className="absolute -right-10 -top-10 size-40 rounded-full bg-white/15 blur-3xl animate-blob" />
        <div className="relative">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] opacity-90">
                Daily Health Report
              </p>
              <p className="text-sm font-bold">
                {new Date(date).toLocaleDateString("en-US", {
                  weekday: "long",
                  month: "short",
                  day: "numeric",
                })}
              </p>
            </div>
            <div className="rounded-2xl bg-white/20 px-3 py-2 text-center backdrop-blur">
              <p className="text-[10px] font-bold uppercase tracking-wider opacity-90">Score</p>
              <p className="text-2xl font-extrabold tabular-nums">{report.score}</p>
            </div>
          </div>

          <p className="mb-4 text-sm font-medium opacity-95">{report.wellnessSummary}</p>

          <div className="grid grid-cols-3 gap-2">
            <ReportMini icon={Flame} label="Calories" value={`${report.calories.value}/${report.calories.goal}`} />
            <ReportMini icon={Beef} label="Protein" value={`${report.protein.value}/${report.protein.goal}g`} />
            <ReportMini icon={Droplet} label="Water" value={`${report.water.value}/${report.water.goal}`} />
          </div>

          <div className="mt-4 space-y-2">
            {report.strengths.length > 0 && (
              <ReportBlock title="Strengths" items={report.strengths} iconTone="✅" />
            )}
            {report.improvements.length > 0 && (
              <ReportBlock title="Areas to improve" items={report.improvements} iconTone="⚠️" />
            )}
            {report.actions.length > 0 && (
              <ReportBlock title="Recommended actions" items={report.actions} iconTone="🎯" />
            )}
          </div>
        </div>
      </section>

      {/* Meal Suggestions */}
      <section className="rounded-3xl bg-card p-5 shadow-elevated">
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex size-9 items-center justify-center rounded-xl gradient-primary text-primary-foreground">
              <Target className="size-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-foreground">Smart Meal Picks</h2>
              <p className="text-[11px] text-muted-foreground">
                {meals.focus === "done"
                  ? "You've met today's calorie target."
                  : meals.focus === "protein"
                  ? `You still need ${meals.remainingProtein}g protein today.`
                  : meals.focus === "carbs"
                  ? `You still need ${meals.remainingCarbs}g carbs today.`
                  : `You still need ${meals.remainingFat}g fat today.`}
              </p>
            </div>
          </div>
          <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-bold text-muted-foreground">
            {meals.remainingCalories} kcal left
          </span>
        </div>

        {meals.suggestions.length === 0 ? (
          <div className="rounded-2xl bg-accent p-4 text-center">
            <p className="text-2xl">🎉</p>
            <p className="mt-1 text-sm font-bold text-accent-foreground">
              Goal complete for today!
            </p>
            <p className="text-xs text-muted-foreground">
              Hydrate and rest — you've hit your target.
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {meals.suggestions.map((s) => (
              <div
                key={s.food.id}
                className="flex items-center justify-between rounded-2xl bg-muted/40 p-3 transition-transform active:scale-[0.99]"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-foreground">
                    {s.food.name}
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    {s.servings}× {s.food.serving} · {Math.round(s.food.calories * s.servings)} kcal
                  </p>
                  <p className="mt-0.5 flex items-center gap-2 text-[10px] font-semibold text-primary">
                    <span>P {(s.food.protein * s.servings).toFixed(0)}g</span>
                    <span className="text-muted-foreground">·</span>
                    <span>C {(s.food.carbs * s.servings).toFixed(0)}g</span>
                    <span className="text-muted-foreground">·</span>
                    <span>F {(s.food.fat * s.servings).toFixed(0)}g</span>
                  </p>
                </div>
                <Link
                  to="/add"
                  className="flex size-9 items-center justify-center rounded-full gradient-primary text-primary-foreground shadow-soft transition-transform active:scale-90"
                  aria-label="Log food"
                >
                  <ArrowRight className="size-4" />
                </Link>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Weekly Review */}
      <section className="rounded-3xl bg-card p-5 shadow-elevated">
        <div className="mb-3 flex items-center gap-2">
          <div className="flex size-9 items-center justify-center rounded-xl bg-[oklch(0.72_0.14_240/0.15)] text-[oklch(0.5_0.18_240)]">
            <TrendingUp className="size-4" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-foreground">Weekly AI Review</h2>
            <p className="text-[11px] text-muted-foreground">
              Last 7 days vs the week before
            </p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <MiniDelta label="Days Logged" value={`${review.metrics.daysLogged}/7`} />
          <MiniDelta
            label="Water Δ"
            value={`${review.metrics.waterDelta >= 0 ? "+" : ""}${review.metrics.waterDelta}%`}
            tone={review.metrics.waterDelta >= 0 ? "up" : "down"}
          />
          <MiniDelta
            label="Score Δ"
            value={`${review.metrics.scoreDelta >= 0 ? "+" : ""}${review.metrics.scoreDelta}`}
            tone={review.metrics.scoreDelta >= 0 ? "up" : "down"}
          />
        </div>

        <div className="mt-4 space-y-3">
          <ListBlock label="Wins" items={review.wins} tone="positive" />
          <ListBlock label="Challenges" items={review.challenges} tone="warning" />
          <ListBlock label="Recommendations" items={review.recommendations} tone="tip" />
        </div>
      </section>

      {/* Achievements */}
      <section className="rounded-3xl bg-card p-5 shadow-soft">
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex size-9 items-center justify-center rounded-xl bg-[oklch(0.78_0.16_55/0.15)] text-[oklch(0.55_0.2_55)]">
              <Trophy className="size-4" />
            </div>
            <h2 className="text-sm font-bold text-foreground">Achievements</h2>
          </div>
          <span className="text-[11px] font-bold text-muted-foreground">
            {unlocked}/{achievements.length} unlocked
          </span>
        </div>
        <div className="space-y-2">
          {achievements.map((a) => (
            <div
              key={a.id}
              className={`rounded-2xl p-3 transition-all ${
                a.unlocked ? "bg-accent" : "bg-muted/40"
              }`}
            >
              <div className="flex items-center gap-3">
                <span className={`text-2xl ${a.unlocked ? "" : "opacity-40 grayscale"}`}>
                  {a.unlocked ? a.icon : "🔒"}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold text-foreground">{a.title}</p>
                  <p className="truncate text-[11px] text-muted-foreground">{a.description}</p>
                </div>
                <span className="text-[11px] font-bold text-foreground">{a.progress}%</span>
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
                <div
                  className={`h-full rounded-full transition-all duration-700 ${
                    a.unlocked ? "gradient-primary" : "bg-muted-foreground/40"
                  }`}
                  style={{ width: `${a.progress}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      <Link
        to="/journey"
        className="flex items-center justify-between rounded-3xl bg-card p-4 shadow-soft transition-transform active:scale-[0.98]"
      >
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-2xl gradient-primary text-primary-foreground">
            <TrendingUp className="size-5" />
          </div>
          <div>
            <p className="text-sm font-bold text-foreground">My Health Journey</p>
            <p className="text-xs text-muted-foreground">
              Timeline, goal forecast & all-time stats
            </p>
          </div>
        </div>
        <ChevronRight className="size-5 text-muted-foreground" />
      </Link>
    </div>
  );
}

function ReportMini({ icon: Icon, label, value }: { icon: any; label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-white/15 p-2.5 backdrop-blur">
      <Icon className="size-3.5 opacity-90" />
      <p className="mt-1 text-[10px] font-bold uppercase tracking-wider opacity-80">{label}</p>
      <p className="text-sm font-extrabold tabular-nums">{value}</p>
    </div>
  );
}

function ReportBlock({ title, items, iconTone }: { title: string; items: string[]; iconTone: string }) {
  return (
    <div className="rounded-2xl bg-white/10 p-3 backdrop-blur-sm">
      <p className="text-[10px] font-bold uppercase tracking-wider opacity-90">
        {iconTone} {title}
      </p>
      <ul className="mt-1 space-y-1">
        {items.map((t, i) => (
          <li key={i} className="text-[12px] font-medium leading-snug">
            • {t}
          </li>
        ))}
      </ul>
    </div>
  );
}

function MiniDelta({ label, value, tone }: { label: string; value: string; tone?: "up" | "down" }) {
  const toneClass =
    tone === "up"
      ? "text-[oklch(0.5_0.17_152)]"
      : tone === "down"
      ? "text-destructive"
      : "text-foreground";
  return (
    <div className="rounded-2xl bg-muted/40 p-2.5 text-center">
      <p className={`text-base font-extrabold tabular-nums ${toneClass}`}>{value}</p>
      <p className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground">{label}</p>
    </div>
  );
}

function ListBlock({ label, items, tone }: { label: string; items: string[]; tone: "positive" | "warning" | "tip" }) {
  if (items.length === 0) return null;
  const dot =
    tone === "positive"
      ? "bg-[oklch(0.74_0.17_152)]"
      : tone === "warning"
      ? "bg-[oklch(0.7_0.2_45)]"
      : "bg-[oklch(0.6_0.2_300)]";
  return (
    <div>
      <p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
        {label}
      </p>
      <ul className="space-y-1">
        {items.map((t, i) => (
          <li key={i} className="flex gap-2 text-[13px] text-foreground">
            <span className={`mt-1.5 size-1.5 shrink-0 rounded-full ${dot}`} />
            <span>{t}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
