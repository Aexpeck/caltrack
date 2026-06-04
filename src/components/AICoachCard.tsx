import { Sparkles, Brain, TrendingUp, Apple } from "lucide-react";

interface Props {
  recommendation: string;
  weeklyInsight: string;
  nutritionTip: string;
}

export function AICoachCard({ recommendation, weeklyInsight, nutritionTip }: Props) {
  const items = [
    { icon: Brain, label: "Today", text: recommendation },
    { icon: TrendingUp, label: "This week", text: weeklyInsight },
    { icon: Apple, label: "Nutrition", text: nutritionTip },
  ];
  return (
    <div className="relative overflow-hidden rounded-3xl gradient-coach p-5 text-white shadow-glow">
      <div className="absolute -right-10 -top-10 size-40 rounded-full bg-white/15 blur-3xl animate-blob" />
      <div className="absolute -left-12 bottom-0 size-32 rounded-full bg-[oklch(0.74_0.17_152)]/30 blur-3xl" />
      <div className="relative">
        <div className="mb-3 flex items-center gap-2">
          <div className="flex size-9 items-center justify-center rounded-2xl bg-white/20 backdrop-blur">
            <Sparkles className="size-4" />
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] opacity-90">AI Coach</p>
            <p className="text-sm font-bold">Personalized for you</p>
          </div>
        </div>
        <ul className="space-y-2">
          {items.map((i) => {
            const I = i.icon;
            return (
              <li key={i.label} className="flex gap-3 rounded-2xl bg-white/10 p-3 backdrop-blur-sm">
                <div className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-white/20">
                  <I className="size-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-wider opacity-80">{i.label}</p>
                  <p className="text-[13px] font-medium leading-snug">{i.text}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}