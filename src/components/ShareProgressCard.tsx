import { useRef, useState } from "react";
import { Share2, Download, X } from "lucide-react";
import { useStore } from "@/lib/store";
import { calculateHealthScore, getStreaks } from "@/lib/health";
import { todayKey } from "@/lib/store";

interface Card {
  id: string;
  title: string;
  value: string;
  sub: string;
  emoji: string;
  gradient: string;
}

export function ShareProgressCard() {
  const { state } = useStore();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const ref = useRef<HTMLDivElement>(null);

  const streaks = getStreaks(state);
  const score = calculateHealthScore(state, todayKey());
  const water7 = Object.values(state.water).reduce((a, b) => a + b, 0);
  const sortedWeights = [...state.weights].sort((a, b) => a.date.localeCompare(b.date));
  const weightDelta = sortedWeights.length >= 2 ? sortedWeights[sortedWeights.length - 1].weight - sortedWeights[0].weight : 0;

  const cards: Card[] = [
    { id: "streak", title: `${streaks.logging} Day Streak`, value: `${streaks.logging}🔥`, sub: "Logging streak — keep it alive", emoji: "🔥", gradient: "linear-gradient(135deg,#f97316,#dc2626)" },
    { id: "weight", title: weightDelta < 0 ? `Lost ${Math.abs(weightDelta).toFixed(1)} kg` : weightDelta > 0 ? `Gained ${weightDelta.toFixed(1)} kg` : "Weight Progress", value: `${weightDelta > 0 ? "+" : ""}${weightDelta.toFixed(1)}kg`, sub: "Tracked with CalTrack AI", emoji: "📉", gradient: "linear-gradient(135deg,#8b5cf6,#3b82f6)" },
    { id: "water", title: "Hydration Achievement", value: `${water7}💧`, sub: "Total glasses logged", emoji: "💧", gradient: "linear-gradient(135deg,#06b6d4,#3b82f6)" },
    { id: "score", title: "Health Score Milestone", value: `${score}/100`, sub: "Today's wellness score", emoji: "⭐", gradient: "linear-gradient(135deg,#22c55e,#10b981)" },
  ];
  const card = cards[active];

  async function downloadCard() {
    if (!ref.current) return;
    const svg = renderSVG(card);
    const blob = new Blob([svg], { type: "image/svg+xml" });
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = 1080;
      canvas.height = 1080;
      const ctx = canvas.getContext("2d")!;
      ctx.drawImage(img, 0, 0, 1080, 1080);
      canvas.toBlob((b) => {
        if (!b) return;
        const a = document.createElement("a");
        a.href = URL.createObjectURL(b);
        a.download = `caltrack-${card.id}.png`;
        a.click();
        URL.revokeObjectURL(url);
      }, "image/png");
    };
    img.src = url;
  }

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="flex w-full items-center justify-between rounded-3xl bg-card p-4 shadow-soft transition-transform active:scale-[0.98]"
      >
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-2xl gradient-primary text-primary-foreground">
            <Share2 className="size-5" />
          </div>
          <div className="text-left">
            <p className="text-sm font-bold text-foreground">Share Your Progress</p>
            <p className="text-xs text-muted-foreground">Create a social-ready card</p>
          </div>
        </div>
      </button>

      {open && (
        <div className="fixed inset-0 z-[90] flex items-end justify-center bg-foreground/40 backdrop-blur-sm sm:items-center">
          <div className="animate-slide-up w-full max-w-md rounded-t-3xl bg-card p-5 sm:rounded-3xl">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-base font-bold text-foreground">Share Progress</h2>
              <button onClick={() => setOpen(false)} className="flex size-8 items-center justify-center rounded-full bg-muted"><X className="size-4" /></button>
            </div>
            <div className="mb-3 flex gap-2 overflow-x-auto pb-2">
              {cards.map((c, i) => (
                <button key={c.id} onClick={() => setActive(i)}
                  className={`whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-bold transition-all ${i === active ? "gradient-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>
                  {c.emoji} {c.id}
                </button>
              ))}
            </div>
            <div
              ref={ref}
              className="relative mx-auto flex aspect-square w-full max-w-[320px] flex-col items-center justify-center overflow-hidden rounded-3xl p-6 text-white shadow-elevated"
              style={{ backgroundImage: card.gradient }}
            >
              <div className="absolute -right-8 -top-8 size-32 rounded-full bg-white/15 blur-2xl" />
              <div className="absolute -bottom-8 -left-8 size-32 rounded-full bg-white/15 blur-2xl" />
              <p className="text-[10px] font-bold uppercase tracking-[0.3em] opacity-80">CalTrack AI</p>
              <p className="mt-3 text-5xl font-extrabold tabular-nums">{card.value}</p>
              <p className="mt-2 text-base font-bold">{card.title}</p>
              <p className="mt-1 text-xs opacity-80">{card.sub}</p>
              <p className="absolute bottom-3 text-[10px] opacity-70">Track Smarter. Eat Better. Feel Better.</p>
            </div>
            <button onClick={downloadCard} className="mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-2xl gradient-primary text-sm font-bold text-primary-foreground shadow-glow">
              <Download className="size-4" /> Download Image
            </button>
          </div>
        </div>
      )}
    </>
  );
}

function renderSVG(card: Card) {
  const safe = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1080" viewBox="0 0 1080 1080">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${gradientStops(card.gradient)[0]}"/>
        <stop offset="100%" stop-color="${gradientStops(card.gradient)[1]}"/>
      </linearGradient>
    </defs>
    <rect width="1080" height="1080" rx="80" fill="url(#g)"/>
    <text x="540" y="280" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="36" font-weight="800" fill="white" opacity="0.85" letter-spacing="8">CALTRACK AI</text>
    <text x="540" y="540" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="200" font-weight="900" fill="white">${safe(card.value)}</text>
    <text x="540" y="660" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="58" font-weight="800" fill="white">${safe(card.title)}</text>
    <text x="540" y="720" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="34" font-weight="500" fill="white" opacity="0.85">${safe(card.sub)}</text>
    <text x="540" y="990" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="28" fill="white" opacity="0.75">Track Smarter. Eat Better. Feel Better.</text>
  </svg>`;
}

function gradientStops(gradient: string): [string, string] {
  const m = gradient.match(/#[0-9a-f]{6}/gi);
  if (m && m.length >= 2) return [m[0], m[1]];
  return ["#22c55e", "#10b981"];
}