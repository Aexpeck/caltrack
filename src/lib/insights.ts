import type { AppState, LogEntry, MealType } from "./store";
import { todayKey } from "./store";
import { dayTotals } from "./health";

/** Insights generated immediately after a food is logged. */
export function smartFoodInsights(state: AppState, entry: LogEntry): string[] {
  const out: string[] = [];
  const today = todayKey();
  const t = dayTotals(state.entries, today);
  const g = state.goals;

  // Macro emphasis of this meal
  const calMeal = Math.max(1, entry.calories);
  const carbPct = (entry.carbs * 4) / calMeal;
  const proteinPct = (entry.protein * 4) / calMeal;
  const fatPct = (entry.fat * 9) / calMeal;
  if (carbPct > 0.6) out.push("This meal was carb-heavy — pair with protein next time.");
  else if (proteinPct > 0.4) out.push(`Nice — ${Math.round(entry.protein)}g of protein added.`);
  else if (fatPct > 0.55) out.push("High-fat meal — keep portions moderate today.");

  // Protein progress signal
  const prevP = t.protein - entry.protein;
  if (prevP < g.protein * 0.5 && t.protein >= g.protein * 0.5) {
    out.push("Protein intake crossed 50% of today's goal.");
  }

  // Vegetable nudge — only one veg meal today?
  const vegCount = state.entries.filter((e) => e.date === today && /salad|spinach|broccoli|kale|veget|carrot|lettuce|tomato|cucumber|pepper/i.test(e.name)).length;
  if (vegCount === 0) out.push("You may need more vegetables today.");

  // Hydration cross-check
  const water = state.water[today] ?? 0;
  if (water < g.water * 0.4) out.push("Hydration is low — sip a glass of water with this meal.");

  return out.slice(0, 2);
}

/** Mini Goals progress (0-100). */
export interface MiniGoal {
  id: string;
  icon: string;
  title: string;
  progress: number;
  current: number;
  target: number;
  unit: string;
}

export function getMiniGoals(state: AppState): MiniGoal[] {
  const today = todayKey();
  const t = dayTotals(state.entries, today);
  const water = state.water[today] ?? 0;
  const last7 = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - i);
    return d.toISOString().slice(0, 10);
  });
  const loggedDays = last7.filter((d) => state.entries.some((e) => e.date === d)).length;

  const pct = (c: number, n: number) => Math.min(100, Math.round((c / n) * 100));
  return [
    { id: "water", icon: "💧", title: "Drink 8 glasses of water", current: water, target: 8, unit: "glasses", progress: pct(water, 8) },
    { id: "protein", icon: "🍗", title: "Reach protein target", current: Math.round(t.protein), target: state.goals.protein, unit: "g", progress: pct(t.protein, state.goals.protein) },
    { id: "logs", icon: "📔", title: "Log meals for 7 days", current: loggedDays, target: 7, unit: "days", progress: pct(loggedDays, 7) },
    { id: "meals", icon: "🍽️", title: "Log all 3 main meals today", current: t.meals.size, target: 3, unit: "meals", progress: pct(t.meals.size, 3) },
  ];
}