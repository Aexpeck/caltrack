import { useState } from "react";
import { Heart, Check } from "lucide-react";
import { useStore, todayKey } from "@/lib/store";
import { toast } from "sonner";

export function CheckInCard() {
  const { state, saveCheckIn } = useStore();
  const today = state.checkIns[todayKey()];
  const [open, setOpen] = useState(false);
  const [mood, setMood] = useState(today?.mood ?? 7);
  const [energy, setEnergy] = useState(today?.energy ?? 7);
  const [sleep, setSleep] = useState(today?.sleep ?? 7);
  const [stress, setStress] = useState(today?.stress ?? 4);

  if (today && !open) {
    return (
      <div className="rounded-3xl bg-card p-5 shadow-soft">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-foreground">
            <Heart className="size-4 text-primary" /> Daily Check-in
          </h2>
          <button onClick={() => setOpen(true)} className="text-[11px] font-bold text-primary">Edit</button>
        </div>
        <div className="grid grid-cols-4 gap-2">
          <CheckPill label="Mood" value={today.mood} tone="primary" />
          <CheckPill label="Energy" value={today.energy} tone="carbs" />
          <CheckPill label="Sleep" value={today.sleep} tone="water" />
          <CheckPill label="Stress" value={today.stress} tone="destructive" inverted />
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-3xl bg-card p-5 shadow-soft">
      <h2 className="mb-1 flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-foreground">
        <Heart className="size-4 text-primary" /> Daily Check-in
      </h2>
      <p className="mb-4 text-xs text-muted-foreground">How do you feel today?</p>
      <div className="space-y-4">
        <Slider label="Energy" value={energy} setValue={setEnergy} />
        <Slider label="Sleep Quality" value={sleep} setValue={setSleep} />
        <Slider label="Stress" value={stress} setValue={setStress} inverted />
        <Slider label="Overall Mood" value={mood} setValue={setMood} />
      </div>
      <button
        onClick={() => {
          saveCheckIn({ mood, energy, sleep, stress });
          setOpen(false);
          toast.success("Check-in saved");
        }}
        className="mt-4 flex h-11 w-full items-center justify-center gap-2 rounded-2xl gradient-primary text-sm font-bold text-primary-foreground shadow-glow transition-transform active:scale-[0.98]"
      >
        <Check className="size-4" /> Save Check-in
      </button>
    </div>
  );
}

function Slider({ label, value, setValue, inverted }: { label: string; value: number; setValue: (n: number) => void; inverted?: boolean }) {
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between">
        <span className="text-xs font-semibold text-foreground">{label}</span>
        <span className="text-xs font-bold tabular-nums text-primary">{value}/10</span>
      </div>
      <input
        type="range"
        min={1}
        max={10}
        value={value}
        onChange={(e) => setValue(parseInt(e.target.value))}
        className="w-full accent-[oklch(0.74_0.17_152)]"
      />
    </div>
  );
}

function CheckPill({ label, value, tone, inverted }: { label: string; value: number; tone: string; inverted?: boolean }) {
  const good = inverted ? value <= 4 : value >= 7;
  const ok = inverted ? value <= 6 : value >= 5;
  const color = good ? "text-primary" : ok ? "text-foreground" : "text-destructive";
  return (
    <div className="flex flex-col items-center rounded-2xl bg-muted/40 p-3">
      <span className={`text-lg font-extrabold tabular-nums ${color}`}>{value}</span>
      <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">{label}</span>
    </div>
  );
}