import { useState } from "react";
import { ChevronRight, ChevronLeft, Sparkles, User2, Activity as ActivityIcon, Target, Ruler } from "lucide-react";
import { useStore } from "@/lib/store";
import { computePersonalizedGoals } from "@/lib/goals";

type ActivityLevel = "sedentary" | "light" | "moderate" | "very";

const ACTIVITIES: { id: ActivityLevel; label: string; sub: string; emoji: string }[] = [
  { id: "sedentary", label: "Sedentary", sub: "Little or no exercise", emoji: "🛋️" },
  { id: "light", label: "Lightly Active", sub: "1–3 days a week", emoji: "🚶" },
  { id: "moderate", label: "Moderately Active", sub: "3–5 days a week", emoji: "🏃" },
  { id: "very", label: "Very Active", sub: "6–7 days a week", emoji: "🏋️" },
];

export function Onboarding() {
  const { setOnboarded, logWeight } = useStore();
  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [age, setAge] = useState(25);
  const [gender, setGender] = useState<"male" | "female" | "other">("male");
  const [heightCm, setHeight] = useState(170);
  const [weight, setWeight] = useState(70);
  const [goalWeight, setGoalWeight] = useState(68);
  const [activity, setActivity] = useState<ActivityLevel>("moderate");

  const steps = 5;
  function next() {
    if (step < steps - 1) setStep((s) => s + 1);
    else finish();
  }
  function back() {
    if (step > 0) setStep((s) => s - 1);
  }
  function finish() {
    const goals = computePersonalizedGoals({
      age, gender, heightCm, weightKg: weight, goalWeight, activity,
    });
    setOnboarded(
      { name, age, gender, heightCm, startingWeight: weight, goalWeight, activity },
      goals,
    );
    logWeight(weight);
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-end justify-center bg-foreground/30 backdrop-blur-sm sm:items-center">
      <div className="animate-slide-up mx-auto flex h-[92vh] w-full max-w-md flex-col rounded-t-3xl bg-card p-6 shadow-elevated sm:h-auto sm:rounded-3xl">
        <div className="mb-4 flex items-center gap-2">
          <div className="flex size-9 items-center justify-center rounded-2xl gradient-primary text-primary-foreground shadow-glow">
            <Sparkles className="size-4" />
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Welcome to CalTrack AI</p>
            <p className="text-sm font-bold text-foreground">Let's personalize your plan</p>
          </div>
        </div>

        {/* progress */}
        <div className="mb-5 flex gap-1.5">
          {Array.from({ length: steps }).map((_, i) => (
            <div key={i} className={`h-1.5 flex-1 rounded-full transition-colors ${i <= step ? "bg-primary" : "bg-muted"}`} />
          ))}
        </div>

        <div className="flex-1 overflow-y-auto">
          {step === 0 && (
            <Section icon={User2} title="What should we call you?">
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                className="w-full rounded-2xl bg-muted px-4 py-3 text-base font-semibold text-foreground outline-none focus:ring-2 focus:ring-primary"
              />
              <NumberField label="Age" value={age} min={10} max={100} step={1} onChange={setAge} suffix="yrs" />
              <div className="grid grid-cols-3 gap-2">
                {(["male", "female", "other"] as const).map((g) => (
                  <button
                    key={g}
                    onClick={() => setGender(g)}
                    className={`rounded-2xl px-3 py-3 text-sm font-bold capitalize transition-all ${gender === g ? "gradient-primary text-primary-foreground shadow-glow" : "bg-muted text-muted-foreground"}`}
                  >{g}</button>
                ))}
              </div>
            </Section>
          )}

          {step === 1 && (
            <Section icon={Ruler} title="Your height">
              <NumberField label="Height" value={heightCm} min={120} max={220} step={1} onChange={setHeight} suffix="cm" />
              <div className="rounded-2xl bg-muted/50 p-4">
                <p className="text-xs text-muted-foreground">We use height with your weight to compute BMI and personalize calorie targets.</p>
              </div>
            </Section>
          )}

          {step === 2 && (
            <Section icon={ActivityIcon} title="Current weight">
              <NumberField label="Weight" value={weight} min={30} max={250} step={1} onChange={setWeight} suffix="kg" />
            </Section>
          )}

          {step === 3 && (
            <Section icon={Target} title="Goal weight">
              <NumberField label="Goal" value={goalWeight} min={30} max={250} step={1} onChange={setGoalWeight} suffix="kg" />
              <div className="rounded-2xl bg-accent/40 p-4">
                <p className="text-xs font-semibold text-foreground">
                  {goalWeight < weight ? `Lose ${(weight - goalWeight).toFixed(1)} kg` : goalWeight > weight ? `Gain ${(goalWeight - weight).toFixed(1)} kg` : "Maintain weight"}
                </p>
              </div>
            </Section>
          )}

          {step === 4 && (
            <Section icon={ActivityIcon} title="Activity level">
              <div className="space-y-2">
                {ACTIVITIES.map((a) => (
                  <button
                    key={a.id}
                    onClick={() => setActivity(a.id)}
                    className={`flex w-full items-center gap-3 rounded-2xl p-3 text-left transition-all ${activity === a.id ? "bg-accent ring-2 ring-primary" : "bg-muted/40"}`}
                  >
                    <span className="text-2xl">{a.emoji}</span>
                    <div className="flex-1">
                      <p className="text-sm font-bold text-foreground">{a.label}</p>
                      <p className="text-xs text-muted-foreground">{a.sub}</p>
                    </div>
                  </button>
                ))}
              </div>
            </Section>
          )}
        </div>

        <div className="mt-5 flex gap-2">
          {step > 0 && (
            <button onClick={back} className="flex h-12 items-center gap-1 rounded-2xl bg-muted px-4 text-sm font-bold text-foreground">
              <ChevronLeft className="size-4" /> Back
            </button>
          )}
          <button
            onClick={next}
            disabled={step === 0 && !name.trim()}
            className="flex h-12 flex-1 items-center justify-center gap-1 rounded-2xl gradient-primary text-sm font-bold text-primary-foreground shadow-glow transition-transform active:scale-[0.98] disabled:opacity-40"
          >
            {step === steps - 1 ? "Generate my plan" : "Next"} <ChevronRight className="size-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

function Section({ icon: Icon, title, children }: { icon: any; title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <div className="flex size-8 items-center justify-center rounded-xl bg-accent text-accent-foreground">
          <Icon className="size-4" />
        </div>
        <h2 className="text-lg font-extrabold text-foreground">{title}</h2>
      </div>
      {children}
    </div>
  );
}

function NumberField({ label, value, min, max, step, onChange, suffix }: { label: string; value: number; min: number; max: number; step: number; onChange: (n: number) => void; suffix: string }) {
  return (
    <div className="rounded-2xl bg-muted/40 p-4">
      <p className="mb-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">{label}</p>
      <div className="flex items-center justify-between">
        <button onClick={() => onChange(Math.max(min, value - step))} className="flex size-10 items-center justify-center rounded-full bg-card shadow-soft">−</button>
        <div className="text-center">
          <span className="text-3xl font-extrabold tabular-nums text-foreground">{value}</span>
          <span className="ml-1 text-sm font-semibold text-muted-foreground">{suffix}</span>
        </div>
        <button onClick={() => onChange(Math.min(max, value + step))} className="flex size-10 items-center justify-center rounded-full gradient-primary text-primary-foreground shadow-glow">+</button>
      </div>
    </div>
  );
}