import { createFileRoute } from "@tanstack/react-router";
import { Moon, Target, Flame, RotateCcw, Trash2, FileText, Sparkles, User2, ScanLine } from "lucide-react";
import { Link } from "@tanstack/react-router";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { WeightGoalCard } from "@/components/WeightGoalCard";
import { toast } from "sonner";
import { useStore } from "@/lib/store";
import { openHealthReport } from "@/lib/report";
import { buildDemoData } from "@/lib/demo";

export const Route = createFileRoute("/settings")({
  head: () => ({
    meta: [
      { title: "Settings — CalTrack AI" },
      { name: "description", content: "Manage your goals, preferences, and data." },
    ],
  }),
  component: SettingsPage,
});

function SettingsPage() {
  const { state, setGoals, toggleDark, clearToday, resetAll, applyDemoData, exitDemo, setProfile } = useStore();

  return (
    <div className="animate-slide-up space-y-5 p-5 pt-8">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Settings</h1>
        <p className="text-sm text-muted-foreground">Customize your CalTrack experience</p>
      </div>

      {state.profile.name && (
        <Section icon={User2} title="Profile">
          <div className="rounded-2xl bg-muted/40 px-4 py-3">
            <p className="text-sm font-bold text-foreground">{state.profile.name}</p>
            <p className="text-xs text-muted-foreground">
              {state.profile.age ?? "—"} yrs • {state.profile.heightCm}cm • Goal {state.profile.goalWeight}kg
            </p>
          </div>
          <button
            onClick={() => {
              if (confirm("Restart onboarding to update your profile?")) {
                setProfile({ onboarded: false });
              }
            }}
            className="w-full rounded-2xl bg-muted/40 px-4 py-3 text-left text-sm font-semibold text-foreground"
          >
            Restart onboarding
          </button>
        </Section>
      )}

      <Section icon={Sparkles} title="Demo Mode">
        <div className="flex items-center justify-between rounded-2xl bg-muted/40 px-4 py-3">
          <div className="pr-3">
            <p className="text-sm font-semibold text-foreground">Populate example data</p>
            <p className="text-xs text-muted-foreground">Adds 14 days of realistic meals, water, weight & check-ins for presentations.</p>
          </div>
          <button
            onClick={() => {
              if (state.demoMode) {
                if (confirm("Exit demo mode and clear sample data?")) {
                  exitDemo();
                  toast.success("Demo data cleared");
                }
              } else {
                applyDemoData(buildDemoData());
                toast.success("Demo mode enabled");
              }
            }}
            className={`relative h-7 w-12 rounded-full transition-colors ${state.demoMode ? "bg-primary" : "bg-muted"}`}
            aria-label="Toggle demo mode"
          >
            <span className={`absolute top-0.5 size-6 rounded-full bg-card shadow-soft transition-all ${state.demoMode ? "left-[22px]" : "left-0.5"}`} />
          </button>
        </div>
      </Section>

      <Section icon={FileText} title="Health Report">
        <button
          onClick={() => openHealthReport(state)}
          className="flex w-full items-center justify-between rounded-2xl gradient-primary px-4 py-3 text-left text-primary-foreground shadow-glow"
        >
          <div>
            <p className="text-sm font-bold">Generate Health Report</p>
            <p className="text-xs opacity-90">Printable PDF-style weekly summary</p>
          </div>
          <FileText className="size-4" />
        </button>
      </Section>

      <WeightGoalCard />

      <Section icon={Flame} title="Calorie Goal">
        <NumberRow
          label="Daily calories (kcal)"
          value={state.goals.calories}
          step={50}
          onChange={(v) => setGoals({ calories: v })}
        />
      </Section>

      <Section icon={Target} title="Macro Goals">
        <NumberRow label="Protein (g)" value={state.goals.protein} step={5} onChange={(v) => setGoals({ protein: v })} />
        <NumberRow label="Carbs (g)" value={state.goals.carbs} step={5} onChange={(v) => setGoals({ carbs: v })} />
        <NumberRow label="Fat (g)" value={state.goals.fat} step={5} onChange={(v) => setGoals({ fat: v })} />
        <NumberRow label="Water (glasses)" value={state.goals.water} step={1} onChange={(v) => setGoals({ water: v })} />
      </Section>

      <Section icon={Moon} title="Appearance">
        <div className="flex items-center justify-between rounded-2xl bg-muted/40 px-4 py-3">
          <div>
            <p className="text-sm font-semibold text-foreground">Dark mode</p>
            <p className="text-xs text-muted-foreground">Easier on the eyes at night</p>
          </div>
          <button
            onClick={toggleDark}
            className={`relative h-7 w-12 rounded-full transition-colors ${
              state.darkMode ? "bg-primary" : "bg-muted"
            }`}
            aria-label="Toggle dark mode"
          >
            <span
              className={`absolute top-0.5 size-6 rounded-full bg-card shadow-soft transition-all ${
                state.darkMode ? "left-[22px]" : "left-0.5"
              }`}
            />
          </button>
        </div>
      </Section>

      <Section icon={ScanLine} title="Wellness">
        <Link
          to="/wellness"
          className="flex w-full items-center justify-between rounded-2xl bg-muted/40 px-4 py-3 text-left"
        >
          <div>
            <p className="text-sm font-semibold text-foreground">Wellness Scan</p>
            <p className="text-xs text-muted-foreground">AI observations from photos</p>
          </div>
          <ScanLine className="size-4 text-muted-foreground" />
        </Link>
      </Section>

      <Section icon={RotateCcw} title="Data">
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <button
              type="button"
              className="flex w-full items-center justify-between rounded-2xl bg-muted/40 px-4 py-3 text-left"
            >
              <div>
                <p className="text-sm font-semibold text-foreground">Reset Today</p>
                <p className="text-xs text-muted-foreground">Clears today&apos;s meals & water only</p>
              </div>
              <RotateCcw className="size-4 text-muted-foreground" />
            </button>
          </AlertDialogTrigger>
          <AlertDialogContent className="rounded-3xl">
            <AlertDialogHeader>
              <AlertDialogTitle>Reset today&apos;s log?</AlertDialogTitle>
              <AlertDialogDescription>
                This removes all food entries and water for today. Your goals, custom foods, recipes, and
                settings are kept.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={() => {
                  clearToday();
                  toast.success("Today's log has been reset");
                }}
              >
                Reset Today
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
        <button
          onClick={() => {
            if (confirm("Reset ALL data including goals?")) {
              resetAll();
              toast.success("All data reset");
            }
          }}
          className="flex w-full items-center justify-between rounded-2xl bg-destructive/10 px-4 py-3 text-left"
        >
          <div>
            <p className="text-sm font-semibold text-destructive">Reset everything</p>
            <p className="text-xs text-destructive/70">Clears all entries & restores defaults</p>
          </div>
          <Trash2 className="size-4 text-destructive" />
        </button>
      </Section>

      <div className="pt-2 text-center">
        <p className="text-xs font-bold text-foreground">CalTrack AI</p>
        <p className="text-xs text-muted-foreground">Track Smarter. Eat Better. Feel Better.</p>
      </div>
    </div>
  );
}

function Section({ icon: Icon, title, children }: { icon: any; title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-3xl bg-card p-5 shadow-soft">
      <div className="mb-3 flex items-center gap-2">
        <div className="flex size-8 items-center justify-center rounded-xl bg-accent text-accent-foreground">
          <Icon className="size-4" />
        </div>
        <h2 className="text-sm font-bold uppercase tracking-wider text-foreground">{title}</h2>
      </div>
      <div className="space-y-2">{children}</div>
    </div>
  );
}

function NumberRow({
  label,
  value,
  step,
  onChange,
}: {
  label: string;
  value: number;
  step: number;
  onChange: (v: number) => void;
}) {
  return (
    <div className="flex items-center justify-between rounded-2xl bg-muted/40 px-4 py-3">
      <p className="text-sm font-semibold text-foreground">{label}</p>
      <div className="flex items-center gap-2">
        <button
          onClick={() => onChange(Math.max(0, value - step))}
          className="flex size-8 items-center justify-center rounded-full bg-card text-foreground shadow-soft"
        >
          −
        </button>
        <input
          type="number"
          value={value}
          onChange={(e) => onChange(parseInt(e.target.value) || 0)}
          className="w-16 rounded-lg bg-card px-2 py-1 text-center text-sm font-bold tabular-nums shadow-soft outline-none"
        />
        <button
          onClick={() => onChange(value + step)}
          className="flex size-8 items-center justify-center rounded-full gradient-primary text-primary-foreground"
        >
          +
        </button>
      </div>
    </div>
  );
}
