import { createFileRoute, Link } from "@tanstack/react-router";
import {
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
import { BarChart3, ChevronRight } from "lucide-react";
import { useStore } from "@/lib/store";
import { weeklyAnalytics } from "@/lib/analytics";
import { Progress } from "@/components/ui/progress";

export const Route = createFileRoute("/analytics")({
  head: () => ({
    meta: [
      { title: "Analytics — CalTrack AI" },
      { name: "description", content: "Weekly calorie, macro, and water trends." },
    ],
  }),
  component: AnalyticsPage,
});

function AnalyticsPage() {
  const { state } = useStore();
  const data = weeklyAnalytics(state);
  const hasData = state.entries.length > 0;

  if (!hasData) {
    return (
      <div className="animate-slide-up space-y-5 p-5 pt-8">
        <header>
          <h1 className="text-2xl font-bold text-foreground">Analytics</h1>
          <p className="text-sm text-muted-foreground">Weekly trends & goal completion</p>
        </header>
        <div className="rounded-3xl bg-card p-10 text-center shadow-soft">
          <BarChart3 className="mx-auto size-12 text-muted-foreground" aria-hidden />
          <p className="mt-4 text-base font-bold text-foreground">
            Log meals for a few days to unlock insights.
          </p>
          <p className="mt-1 text-xs text-muted-foreground">Charts appear after you start tracking.</p>
          <Link
            to="/add"
            className="mt-4 inline-block rounded-2xl gradient-primary px-5 py-2.5 text-sm font-bold text-primary-foreground"
          >
            Log a meal
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-slide-up space-y-5 p-5 pt-8">
      <header>
        <h1 className="text-2xl font-bold text-foreground">Analytics</h1>
        <p className="text-sm text-muted-foreground">Last 7 days</p>
      </header>

      <div className="grid grid-cols-2 gap-2.5">
        <StatCard label="Avg daily calories" value={data.avgCalories} unit="kcal" />
        <StatCard label="Goal completion" value={data.goalCompletionPct} unit="%" />
      </div>

      <ChartCard title="Calories — last 7 days">
        <ResponsiveContainer width="100%" height={180}>
          <BarChart data={data.daily}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
            <XAxis dataKey="day" fontSize={11} tickLine={false} axisLine={false} />
            <YAxis fontSize={11} tickLine={false} axisLine={false} width={36} />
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

      <ChartCard title="Macro trends">
        <ResponsiveContainer width="100%" height={160}>
          <LineChart data={data.daily}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
            <XAxis dataKey="day" fontSize={11} tickLine={false} axisLine={false} />
            <YAxis fontSize={11} tickLine={false} axisLine={false} width={32} />
            <Tooltip
              contentStyle={{
                background: "var(--color-card)",
                border: "1px solid var(--color-border)",
                borderRadius: 12,
                fontSize: 12,
              }}
            />
            <Line type="monotone" dataKey="protein" stroke="oklch(0.68 0.18 25)" strokeWidth={2} dot={{ r: 3 }} />
            <Line type="monotone" dataKey="carbs" stroke="oklch(0.78 0.16 75)" strokeWidth={2} dot={{ r: 3 }} />
            <Line type="monotone" dataKey="fat" stroke="oklch(0.72 0.15 290)" strokeWidth={2} dot={{ r: 3 }} />
          </LineChart>
        </ResponsiveContainer>
        <Legend items={[
          { color: "oklch(0.68 0.18 25)", label: "Protein" },
          { color: "oklch(0.78 0.16 75)", label: "Carbs" },
          { color: "oklch(0.72 0.15 290)", label: "Fat" },
        ]} />
      </ChartCard>

      <ChartCard title="Water intake">
        <ResponsiveContainer width="100%" height={140}>
          <BarChart data={data.daily}>
            <XAxis dataKey="day" fontSize={11} tickLine={false} axisLine={false} />
            <YAxis fontSize={11} tickLine={false} axisLine={false} width={28} />
            <Tooltip
              contentStyle={{
                background: "var(--color-card)",
                border: "1px solid var(--color-border)",
                borderRadius: 12,
              }}
            />
            <Bar dataKey="water" fill="oklch(0.72 0.13 230)" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>

      <div className="rounded-3xl bg-card p-5 shadow-soft">
        <h2 className="mb-3 text-sm font-bold uppercase tracking-wider text-muted-foreground">
          Daily goal progress
        </h2>
        <ul className="space-y-3">
          {data.daily.map((d) => (
            <li key={d.date}>
              <div className="mb-1 flex justify-between text-xs font-semibold">
                <span>{d.day}</span>
                <span className="tabular-nums">{d.goalCompletion}%</span>
              </div>
              <Progress value={d.goalCompletion} className="h-2" />
            </li>
          ))}
        </ul>
      </div>

      <Link
        to="/progress"
        className="flex items-center justify-between rounded-3xl bg-card p-4 shadow-soft"
      >
        <span className="text-sm font-bold text-foreground">Weight & BMI progress</span>
        <ChevronRight className="size-5 text-muted-foreground" />
      </Link>
    </div>
  );
}

function StatCard({ label, value, unit }: { label: string; value: number; unit: string }) {
  return (
    <div className="rounded-2xl bg-card p-4 shadow-soft">
      <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">{label}</p>
      <p className="mt-1 text-2xl font-extrabold tabular-nums text-foreground">
        {value}
        <span className="ml-0.5 text-sm font-semibold text-muted-foreground">{unit}</span>
      </p>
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

function Legend({ items }: { items: { color: string; label: string }[] }) {
  return (
    <div className="mt-2 flex flex-wrap gap-3">
      {items.map((s) => (
        <div key={s.label} className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <span className="size-2.5 rounded-full" style={{ background: s.color }} />
          {s.label}
        </div>
      ))}
    </div>
  );
}
