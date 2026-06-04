import type { LucideIcon } from "lucide-react";

interface Props {
  icon: LucideIcon;
  label: string;
  value: string;
  sub?: string;
  variant: "score" | "calories" | "water" | "streak";
}

const variantClass: Record<Props["variant"], string> = {
  score: "gradient-score",
  calories: "gradient-primary",
  water: "gradient-water",
  streak: "gradient-streak",
};

export function HeroStat({ icon: Icon, label, value, sub, variant }: Props) {
  return (
    <div className={`relative overflow-hidden rounded-2xl ${variantClass[variant]} p-3 text-white shadow-soft`}>
      <div className="absolute -right-4 -top-4 size-16 rounded-full bg-white/15 blur-xl animate-blob" />
      <div className="relative">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-bold uppercase tracking-wider opacity-90">{label}</span>
          <Icon className="size-4 opacity-90" />
        </div>
        <p className="mt-1 text-2xl font-extrabold tabular-nums leading-tight">{value}</p>
        {sub && <p className="text-[10px] font-medium opacity-80">{sub}</p>}
      </div>
    </div>
  );
}
