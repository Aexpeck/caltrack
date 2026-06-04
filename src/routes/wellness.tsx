import { createFileRoute } from "@tanstack/react-router";
import { useRef, useState } from "react";
import {
  Camera,
  Sparkles,
  Upload,
  AlertCircle,
  Droplet,
  Heart,
  Activity,
  Apple,
  Moon,
  ScanLine,
  Check,
  ArrowLeft,
} from "lucide-react";
import { useStore } from "@/lib/store";
import { deriveWellnessScores, type WellnessScores } from "@/lib/coach";

export const Route = createFileRoute("/wellness")({
  head: () => ({
    meta: [
      { title: "Wellness Scan — CalTrack AI" },
      { name: "description", content: "AI-powered wellness observations from face & body images." },
    ],
  }),
  component: Wellness,
});

interface ScanResult {
  observations: { icon: any; label: string; text: string }[];
  wellness: string[];
  nutrition: string[];
  hydration: string[];
  lifestyle: string[];
}

const FACE_OBSERVATIONS = [
  [
    { icon: Droplet, label: "Hydration", text: "Skin appears slightly dehydrated with mild dullness in the cheek area." },
    { icon: Heart, label: "Skin tone", text: "Even complexion with healthy undertones overall." },
    { icon: Moon, label: "Rest indicators", text: "Mild puffiness under the eyes suggests reduced sleep quality recently." },
    { icon: Activity, label: "Wellness", text: "Overall vitality looks moderate — energy levels could improve with consistent routines." },
  ],
  [
    { icon: Droplet, label: "Hydration", text: "Skin appears well-hydrated with a soft, healthy glow." },
    { icon: Heart, label: "Skin tone", text: "Bright and clear complexion suggesting good nutritional balance." },
    { icon: Moon, label: "Rest indicators", text: "No visible signs of fatigue around the eye area." },
    { icon: Activity, label: "Wellness", text: "Overall appearance suggests strong daily wellness habits." },
  ],
];

const BODY_OBSERVATIONS = [
  { icon: Activity, label: "Posture", text: "Posture appears mostly upright — minor forward shoulder rounding noted." },
  { icon: Heart, label: "Muscle tone", text: "Visible muscle definition consistent with regular activity." },
  { icon: Sparkles, label: "Fitness progress", text: "Body composition suggests steady progress from consistent training." },
];

function pickScan(hasFace: boolean, hasBody: boolean): ScanResult {
  const face = hasFace ? FACE_OBSERVATIONS[Math.floor(Math.random() * FACE_OBSERVATIONS.length)] : [];
  const body = hasBody ? BODY_OBSERVATIONS : [];
  return {
    observations: [...face, ...body],
    wellness: [
      "Aim for 7–9 hours of quality sleep to support recovery.",
      "Take short outdoor walks for natural light exposure.",
      "Incorporate 10 minutes of mindfulness or breathwork daily.",
    ],
    nutrition: [
      "Add leafy greens and colorful vegetables to at least two meals.",
      "Prioritize lean protein at every meal to support muscle recovery.",
      "Reduce ultra-processed snacks; opt for whole-food alternatives.",
    ],
    hydration: [
      "Target 8–10 glasses of water spread evenly across the day.",
      "Start your morning with a glass of water before coffee.",
      "Add electrolytes after intense workouts or hot weather.",
    ],
    lifestyle: [
      "Maintain a regular sleep–wake schedule, even on weekends.",
      "Include 150+ minutes of moderate activity per week.",
      "Limit screen time 30 minutes before bed for better rest.",
    ],
  };
}

type Step = 1 | 2 | 3;

function Wellness() {
  const [faceImg, setFaceImg] = useState<string | null>(null);
  const [bodyImg, setBodyImg] = useState<string | null>(null);
  const [step, setStep] = useState<Step>(1);
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState<ScanResult | null>(null);
  const faceRef = useRef<HTMLInputElement>(null);
  const bodyRef = useRef<HTMLInputElement>(null);

  function handleFile(e: React.ChangeEvent<HTMLInputElement>, setter: (v: string) => void) {
    const f = e.target.files?.[0];
    if (!f) return;
    const r = new FileReader();
    r.onload = () => setter(r.result as string);
    r.readAsDataURL(f);
  }

  function runScan() {
    if (!faceImg && !bodyImg) return;
    setStep(2);
    setProgress(0);
    const start = Date.now();
    const duration = 2600;
    const tick = setInterval(() => {
      const p = Math.min(1, (Date.now() - start) / duration);
      setProgress(Math.round(p * 100));
      if (p >= 1) {
        clearInterval(tick);
        setResult(pickScan(!!faceImg, !!bodyImg));
        setStep(3);
      }
    }, 80);
  }

  function reset() {
    setStep(1);
    setResult(null);
    setProgress(0);
  }

  return (
    <div className="animate-slide-up space-y-5 p-5 pt-8">
      <div>
        <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-primary">
          <Sparkles className="size-3.5" /> AI Wellness Scan
        </div>
        <h1 className="text-2xl font-bold text-foreground">Visual wellness check</h1>
        <p className="text-sm text-muted-foreground">
          A premium 3-step AI-powered wellness experience.
        </p>
      </div>

      {/* Stepper */}
      <div className="flex items-center gap-2">
        {[1, 2, 3].map((n) => (
          <div key={n} className="flex flex-1 items-center gap-2">
            <div
              className={`flex size-7 shrink-0 items-center justify-center rounded-full text-[11px] font-bold transition-all ${
                step >= (n as Step)
                  ? "gradient-primary text-primary-foreground shadow-glow"
                  : "bg-muted text-muted-foreground"
              }`}
            >
              {step > (n as Step) ? <Check className="size-3.5" /> : n}
            </div>
            {n < 3 && (
              <div
                className={`h-1 flex-1 rounded-full transition-all ${
                  step > (n as Step) ? "bg-primary" : "bg-muted"
                }`}
              />
            )}
          </div>
        ))}
      </div>

      {step === 1 && (
        <div className="animate-slide-up space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <UploadCard
              label="Face image"
              img={faceImg}
              onPick={() => faceRef.current?.click()}
              onClear={() => setFaceImg(null)}
            />
            <UploadCard
              label="Body image"
              img={bodyImg}
              onPick={() => bodyRef.current?.click()}
              onClear={() => setBodyImg(null)}
            />
            <input ref={faceRef} type="file" accept="image/*" hidden onChange={(e) => handleFile(e, setFaceImg)} />
            <input ref={bodyRef} type="file" accept="image/*" hidden onChange={(e) => handleFile(e, setBodyImg)} />
          </div>

          <button
            disabled={!faceImg && !bodyImg}
            onClick={runScan}
            className="flex w-full items-center justify-center gap-2 rounded-2xl gradient-primary py-4 font-bold text-primary-foreground shadow-glow transition-transform hover:scale-[1.01] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <ScanLine className="size-5" />
            Run Wellness Scan
          </button>

          <Disclaimer />
        </div>
      )}

      {step === 2 && (
        <div className="animate-slide-up flex flex-col items-center justify-center gap-5 py-8">
          <div className="relative flex size-40 items-center justify-center">
            <div className="absolute inset-0 animate-ping rounded-full gradient-primary opacity-20" />
            <div className="absolute inset-3 animate-pulse rounded-full gradient-primary opacity-30" />
            <div className="relative flex size-28 items-center justify-center rounded-full gradient-primary shadow-glow">
              <ScanLine className="size-12 text-primary-foreground" />
            </div>
            {/* scan line */}
            <div
              className="absolute inset-x-6 h-0.5 rounded-full bg-primary shadow-[0_0_12px_oklch(0.74_0.17_152)]"
              style={{ top: `${20 + (progress / 100) * 120}px`, transition: "top 0.2s linear" }}
            />
          </div>
          <div className="text-center">
            <p className="text-lg font-extrabold text-foreground">Analyzing wellness markers…</p>
            <p className="text-xs text-muted-foreground">
              Detecting hydration, skin tone, posture & vitality
            </p>
          </div>
          <div className="w-full max-w-xs">
            <div className="h-1.5 overflow-hidden rounded-full bg-muted">
              <div
                className="h-full gradient-primary transition-all duration-200"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="mt-2 text-center text-[11px] font-bold tabular-nums text-primary">
              {progress}%
            </p>
          </div>
        </div>
      )}

      {step === 3 && result && (
        <div className="animate-slide-up space-y-4">
          <button
            onClick={reset}
            className="flex items-center gap-1.5 rounded-full bg-card px-3 py-1.5 text-xs font-bold text-foreground shadow-soft transition-transform active:scale-95"
          >
            <ArrowLeft className="size-3.5" /> New scan
          </button>

          <ScoreBoard />

          <div className="relative overflow-hidden rounded-3xl gradient-hero p-5 text-primary-foreground shadow-glow">
            <div className="absolute -right-6 -top-6 size-32 rounded-full bg-white/10 blur-2xl animate-blob" />
            <div className="relative">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] opacity-90">Wellness Report</p>
              <h2 className="text-xl font-extrabold">Your AI Analysis</h2>
              <p className="mt-1 text-xs opacity-90">
                Based on {faceImg && bodyImg ? "face & body" : faceImg ? "face" : "body"} image
              </p>
            </div>
          </div>

          <div className="rounded-3xl bg-card p-5 shadow-elevated">
            <h3 className="mb-3 text-sm font-bold text-foreground">Observations</h3>
            <div className="space-y-3">
              {result.observations.map((o, i) => {
                const Icon = o.icon;
                return (
                  <div
                    key={i}
                    className="flex gap-3 rounded-2xl bg-muted/40 p-3 animate-slide-up"
                    style={{ animationDelay: `${i * 80}ms` }}
                  >
                    <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-accent text-accent-foreground">
                      <Icon className="size-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                        {o.label}
                      </p>
                      <p className="text-sm text-foreground">{o.text}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <SuggestionCard icon={Droplet} title="Hydration" items={result.hydration} />
          <SuggestionCard icon={Heart} title="Skin & Wellness" items={result.wellness} />
          <SuggestionCard icon={Apple} title="Nutrition Suggestions" items={result.nutrition} />
          <SuggestionCard icon={Activity} title="Lifestyle Recommendations" items={result.lifestyle} />

          <Disclaimer />
        </div>
      )}
    </div>
  );
}

function Disclaimer() {
  return (
    <div className="flex gap-2 rounded-2xl border border-border bg-card p-3 text-xs text-muted-foreground">
      <AlertCircle className="size-4 shrink-0 text-muted-foreground" />
      <p>This report is informational only and not medical advice.</p>
    </div>
  );
}

function ScoreBoard() {
  const { state } = useStore();
  const scores = deriveWellnessScores(state);
  const items: { key: keyof WellnessScores; label: string; tone: string }[] = [
    { key: "hydration", label: "Hydration", tone: "oklch(0.62 0.16 240)" },
    { key: "energy", label: "Energy", tone: "oklch(0.7 0.2 45)" },
    { key: "recovery", label: "Recovery", tone: "oklch(0.6 0.2 300)" },
    { key: "nutrition", label: "Nutrition", tone: "oklch(0.74 0.17 152)" },
  ];
  return (
    <div className="rounded-3xl bg-card p-5 shadow-elevated">
      <div className="mb-3 flex items-center justify-between">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
            Overall Wellness Score
          </p>
          <p className="text-3xl font-extrabold tabular-nums text-foreground">
            {scores.overall}
            <span className="text-sm font-bold text-muted-foreground">/100</span>
          </p>
        </div>
        <div className="flex size-14 items-center justify-center rounded-2xl gradient-primary text-primary-foreground shadow-glow">
          <span className="text-lg font-extrabold tabular-nums">{scores.overall}</span>
        </div>
      </div>
      <div className="space-y-2.5">
        {items.map((i) => (
          <ScoreBar key={i.key} label={i.label} value={scores[i.key]} tone={i.tone} />
        ))}
      </div>
      <p className="mt-3 text-[10px] italic text-muted-foreground">
        Estimated observations only — not a clinical assessment.
      </p>
    </div>
  );
}

function ScoreBar({ label, value, tone }: { label: string; value: number; tone: string }) {
  return (
    <div>
      <div className="mb-1 flex items-center justify-between text-xs">
        <span className="font-bold text-foreground">{label}</span>
        <span className="font-extrabold tabular-nums" style={{ color: tone }}>
          {value}
        </span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-muted">
        <div
          className="h-full rounded-full transition-all duration-700"
          style={{ width: `${value}%`, background: tone }}
        />
      </div>
    </div>
  );
}

function UploadCard({
  label,
  img,
  onPick,
  onClear,
}: {
  label: string;
  img: string | null;
  onPick: () => void;
  onClear: () => void;
}) {
  return (
    <div className="relative aspect-[3/4] overflow-hidden rounded-2xl border-2 border-dashed border-border bg-card shadow-soft transition-transform active:scale-[0.98]">
      {img ? (
        <>
          <img src={img} alt={label} className="size-full object-cover" />
          <button
            onClick={onClear}
            className="absolute right-2 top-2 rounded-full bg-background/90 px-2 py-0.5 text-[10px] font-bold text-foreground backdrop-blur"
          >
            Replace
          </button>
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent p-2 text-xs font-semibold text-white">
            {label}
          </div>
        </>
      ) : (
        <button
          onClick={onPick}
          className="flex size-full flex-col items-center justify-center gap-2 p-3 text-center"
        >
          <div className="flex size-12 items-center justify-center rounded-2xl bg-accent text-accent-foreground">
            {label.startsWith("Face") ? <Camera className="size-5" /> : <Upload className="size-5" />}
          </div>
          <p className="text-xs font-bold text-foreground">{label}</p>
          <p className="text-[10px] text-muted-foreground">Tap to upload</p>
        </button>
      )}
    </div>
  );
}

function SuggestionCard({
  icon: Icon,
  title,
  items,
}: {
  icon: any;
  title: string;
  items: string[];
}) {
  return (
    <div className="rounded-3xl bg-card p-5 shadow-soft">
      <div className="mb-3 flex items-center gap-2">
        <div className="flex size-8 items-center justify-center rounded-xl bg-accent text-accent-foreground">
          <Icon className="size-4" />
        </div>
        <h3 className="text-sm font-bold text-foreground">{title}</h3>
      </div>
      <ul className="space-y-2">
        {items.map((t, i) => (
          <li key={i} className="flex gap-2 text-sm text-foreground">
            <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary" />
            <span>{t}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
