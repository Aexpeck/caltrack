import type { LucideIcon } from "lucide-react";

interface Props {
  icon: LucideIcon;
  label: string;
  value: string;
  delta?: string;
  deltaTone?: "up" | "down" | "flat";
  accent?: string;
}

export function StatTile({ icon: Icon, label, value, delta, deltaTone = "flat", accent = "text-primary" }: Props) {
  const toneClass =
    deltaTone === "up"
      ? "text-[oklch(0.74_0.17_152)]"
      : deltaTone === "down"
      ? "text-destructive"
      : "text-muted-foreground";
  return (
    <div className="rounded-2xl bg-card p-3 shadow-soft transition-transform hover:-translate-y-0.5">
      <div className="flex items-center justify-between">
        <div className={`flex size-8 items-center justify-center rounded-xl bg-muted ${accent}`}>
          <Icon className="size-4" />
        </div>
        {delta && <span className={`text-[10px] font-bold ${toneClass}`}>{delta}</span>}
      </div>
      <p className="mt-2 text-lg font-extrabold tabular-nums text-foreground leading-tight">{value}</p>
      <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">{label}</p>
    </div>
  );
}
