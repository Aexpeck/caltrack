import type { AppState } from "./store";
import { todayKey } from "./store";
import { dayTotals } from "./health";

export interface DashboardStats {
  caloriesConsumed: number;
  caloriesRemaining: number;
  goalPercent: number;
  foodsLogged: number;
  mealsLogged: number;
}

export function getDashboardStats(state: AppState): DashboardStats {
  const date = todayKey();
  const t = dayTotals(state.entries, date);
  const goal = state.goals.calories;
  const remaining = Math.max(0, goal - t.calories);
  const goalPercent = goal > 0 ? Math.min(100, Math.round((t.calories / goal) * 100)) : 0;
  return {
    caloriesConsumed: t.calories,
    caloriesRemaining: remaining,
    goalPercent,
    foodsLogged: t.count,
    mealsLogged: t.meals.size,
  };
}

export function getIntelligentInsights(state: AppState): string[] {
  const date = todayKey();
  const t = dayTotals(state.entries, date);
  const g = state.goals;
  const out: string[] = [];

  if (t.count === 0) return ["Log your first meal to unlock personalized insights."];

  if (t.protein < g.protein * 0.7) {
    out.push("Protein intake is below target.");
  }

  const under = g.calories - t.calories;
  if (under > 100) {
    out.push(`You are ${under} calories under your goal.`);
  } else if (t.calories > g.calories * 1.05) {
    out.push("You're slightly over your calorie goal today.");
  } else if (t.calories >= g.calories * 0.85 && t.calories <= g.calories * 1.05) {
    out.push("Great job staying within your calorie range.");
  }

  if ((state.water[date] ?? 0) < g.water * 0.5) {
    out.push("Hydration is behind — grab a glass of water.");
  }

  return out.slice(0, 3);
}
