import type { AppState } from "./store";
import { lastNDates, dayTotals } from "./health";

export function weeklyAnalytics(state: AppState) {
  const days = lastNDates(7);
  const daily = days.map((d) => {
    const t = dayTotals(state.entries, d);
    const goal = state.goals.calories;
    const completion = goal > 0 ? Math.min(100, Math.round((t.calories / goal) * 100)) : 0;
    return {
      date: d,
      day: new Date(d + "T12:00:00").toLocaleDateString("en-US", { weekday: "short" }),
      calories: t.calories,
      protein: Math.round(t.protein),
      carbs: Math.round(t.carbs),
      fat: Math.round(t.fat),
      water: state.water[d] ?? 0,
      goalCompletion: completion,
    };
  });

  const avgCalories = Math.round(daily.reduce((a, b) => a + b.calories, 0) / 7);
  const goalCompletionPct = Math.round(
    daily.reduce((a, b) => a + b.goalCompletion, 0) / 7,
  );

  return { daily, avgCalories, goalCompletionPct };
}

export function estimateWeightTimeline(
  current: number,
  target: number,
  weeklyGoal: number,
): { weeks: number | null; message: string } {
  if (!current || !target || !weeklyGoal) {
    return { weeks: null, message: "Set current weight, target, and weekly goal to see an estimate." };
  }
  const diff = Math.abs(target - current);
  if (diff < 0.1) return { weeks: 0, message: "You've reached your target weight." };
  const weeks = Math.ceil(diff / Math.max(0.1, weeklyGoal));
  const eta = new Date();
  eta.setDate(eta.getDate() + weeks * 7);
  return {
    weeks,
    message: `Estimated ${weeks} week${weeks === 1 ? "" : "s"} — around ${eta.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}`,
  };
}
