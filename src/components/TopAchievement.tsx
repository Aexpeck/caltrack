import { Trophy } from "lucide-react";
import { useStore } from "@/lib/store";
import { getAchievements } from "@/lib/coach";

export function TopAchievement() {
  const { state } = useStore();
  const all = getAchievements(state);
  const unlocked = all.filter((a) => a.unlocked);
  const inProgress = all.filter((a) => !a.unlocked).sort((a, b) => b.progress - a.progress);
  const featured = unlocked[0] ?? inProgress[0] ?? all[0];
  if (!featured) return null;

  return (
    <div className="relative overflow-hidden rounded-3xl gradient-streak p-5 text-white shadow-glow">
      <div className="absolute -right-6 -top-6 size-24 rounded-full bg-white/15 blur-2xl animate-blob" />
      <div className="flex items-center gap-3">
        <div className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-white/20 text-3xl backdrop-blur">
          {featured.unlocked ? featured.icon : "🔒"}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-[0.2em] opacity-90">
            <Trophy className="size-3" /> Top Achievement
          </div>
          <p className="truncate text-base font-extrabold">{featured.title}</p>
          <p className="truncate text-xs opacity-90">{featured.description}</p>
          {!featured.unlocked && (
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/25">
              <div className="h-full rounded-full bg-white" style={{ width: `${featured.progress}%` }} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}