import type { AppState, LogEntry, Goals } from "./store";

export function dateKey(d: Date) {
  return d.toISOString().slice(0, 10);
}

export function lastNDates(n: number): string[] {
  const out: string[] = [];
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    out.push(dateKey(d));
  }
  return out;
}

export function dayTotals(entries: LogEntry[], date: string) {
  return entries
    .filter((e) => e.date === date)
    .reduce(
      (acc, e) => ({
        calories: acc.calories + e.calories,
        protein: acc.protein + e.protein,
        carbs: acc.carbs + e.carbs,
        fat: acc.fat + e.fat,
        count: acc.count + 1,
        meals: acc.meals.add(e.meal),
      }),
      { calories: 0, protein: 0, carbs: 0, fat: 0, count: 0, meals: new Set<string>() },
    );
}

/**
 * Health Score 0-100. Weights:
 *  - Calorie goal completion: 30
 *  - Protein intake: 25
 *  - Water intake: 20
 *  - Food variety (# unique foods): 15
 *  - Meal consistency (# meal types covered): 10
 */
export function calculateHealthScore(state: AppState, date: string): number {
  const entries = state.entries.filter((e) => e.date === date);
  const totals = dayTotals(state.entries, date);
  const water = state.water[date] ?? 0;
  const { goals } = state;

  // Calorie completion — peak at 1.0, falls off either side
  const calRatio = goals.calories > 0 ? totals.calories / goals.calories : 0;
  const calScore = Math.max(0, 1 - Math.abs(calRatio - 1) * 1.5) * 30;

  const proteinScore = Math.min(1, totals.protein / Math.max(1, goals.protein)) * 25;
  const waterScore = Math.min(1, water / Math.max(1, goals.water)) * 20;

  const uniqueFoods = new Set(entries.map((e) => e.foodId)).size;
  const varietyScore = Math.min(1, uniqueFoods / 6) * 15;

  const mealsCovered = totals.meals.size;
  const consistencyScore = Math.min(1, mealsCovered / 3) * 10;

  if (entries.length === 0 && water === 0) return 0;
  return Math.round(calScore + proteinScore + waterScore + varietyScore + consistencyScore);
}

export function scoreLabel(score: number): { label: string; tone: string } {
  if (score >= 85) return { label: "Excellent", tone: "text-primary" };
  if (score >= 70) return { label: "Good", tone: "text-primary" };
  if (score >= 50) return { label: "Average", tone: "text-carbs" };
  return { label: "Needs Improvement", tone: "text-destructive" };
}

// BMI
export function calculateBMI(heightCm: number, weightKg: number): number {
  if (heightCm <= 0) return 0;
  const m = heightCm / 100;
  return weightKg / (m * m);
}

export function bmiCategory(bmi: number): { label: string; tone: string; pct: number } {
  // pct used to position marker on meter from 14 to 40
  const clamped = Math.max(14, Math.min(40, bmi));
  const pct = ((clamped - 14) / (40 - 14)) * 100;
  if (bmi < 18.5) return { label: "Underweight", tone: "text-water", pct };
  if (bmi < 25) return { label: "Normal", tone: "text-primary", pct };
  if (bmi < 30) return { label: "Overweight", tone: "text-carbs", pct };
  return { label: "Obese", tone: "text-destructive", pct };
}

// Streaks
function hasActivity(state: AppState, date: string): boolean {
  return state.entries.some((e) => e.date === date);
}

function metCalorieGoal(state: AppState, date: string): boolean {
  const t = dayTotals(state.entries, date);
  const g = state.goals.calories;
  return t.calories >= g * 0.85 && t.calories <= g * 1.1;
}

function metWaterGoal(state: AppState, date: string): boolean {
  return (state.water[date] ?? 0) >= state.goals.water;
}

function streakBack(state: AppState, predicate: (d: string) => boolean): number {
  let count = 0;
  for (let i = 0; i < 365; i++) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const k = dateKey(d);
    if (predicate(k)) count++;
    else break;
  }
  return count;
}

export function getStreaks(state: AppState) {
  return {
    logging: streakBack(state, (d) => hasActivity(state, d)),
    water: streakBack(state, (d) => metWaterGoal(state, d)),
    calorie: streakBack(state, (d) => metCalorieGoal(state, d)),
  };
}

export interface Badge {
  id: string;
  icon: string;
  label: string;
  description: string;
  unlocked: boolean;
}

export function getBadges(state: AppState): Badge[] {
  const streaks = getStreaks(state);
  const last7Scores = lastNDates(7).map((d) => calculateHealthScore(state, d));
  const avgScore = last7Scores.reduce((a, b) => a + b, 0) / 7;
  return [
    {
      id: "streak7",
      icon: "🔥",
      label: "7-Day Streak",
      description: "Logged meals 7 days in a row",
      unlocked: streaks.logging >= 7,
    },
    {
      id: "hydration",
      icon: "💧",
      label: "Hydration Champion",
      description: "Hit water goal 5 days running",
      unlocked: streaks.water >= 5,
    },
    {
      id: "healthy",
      icon: "🥗",
      label: "Healthy Week",
      description: "7-day avg health score ≥ 70",
      unlocked: avgScore >= 70,
    },
    {
      id: "fitness",
      icon: "🏋️",
      label: "Fitness Consistency",
      description: "Hit calorie goal 5 days running",
      unlocked: streaks.calorie >= 5,
    },
  ];
}

// Enhanced AI Coach — dynamic recommendations
export function generateCoachInsights(state: AppState): string[] {
  const tips: string[] = [];
  const days = lastNDates(7);
  const totals = days.map((d) => dayTotals(state.entries, d));

  // Protein streak below target
  let proteinBelowStreak = 0;
  for (let i = totals.length - 1; i >= 0; i--) {
    if (totals[i].protein < state.goals.protein * 0.8 && totals[i].count > 0) proteinBelowStreak++;
    else break;
  }
  if (proteinBelowStreak >= 3) {
    tips.push(`Your protein intake has been below target for ${proteinBelowStreak} consecutive days.`);
  }

  // Dinner overshoot
  const dinnerCals = state.entries
    .filter((e) => days.includes(e.date) && e.meal === "Dinner")
    .reduce((a, e) => a + e.calories, 0);
  const dinnerAvg = dinnerCals / 7;
  if (dinnerAvg > state.goals.calories * 0.5) {
    tips.push("You are consistently exceeding your calorie goal at dinner.");
  }

  // Water trend
  const recentWater = days.slice(-3).map((d) => state.water[d] ?? 0);
  const earlierWater = days.slice(0, 4).map((d) => state.water[d] ?? 0);
  const recentAvg = recentWater.reduce((a, b) => a + b, 0) / recentWater.length;
  const earlierAvg = earlierWater.reduce((a, b) => a + b, 0) / earlierWater.length;
  if (recentAvg > earlierAvg + 1) {
    tips.push("Water intake is improving this week — keep it up!");
  } else if (recentAvg < state.goals.water * 0.6) {
    tips.push("Hydration is trending low — aim for a glass of water with each meal.");
  }

  // Variety
  const uniqueFoods = new Set(state.entries.filter((e) => days.includes(e.date)).map((e) => e.foodId)).size;
  if (uniqueFoods < 8 && state.entries.length > 0) {
    tips.push("Adding more variety to your meals could improve your health score.");
  }

  // Health score boost
  const todayScore = calculateHealthScore(state, days[days.length - 1]);
  if (todayScore < 70 && state.entries.length > 0) {
    tips.push("Adding more protein-rich foods could improve your health score today.");
  }

  if (tips.length === 0) {
    tips.push("You're doing great — stay consistent with logging and hydration.");
  }

  return tips.slice(0, 4);
}

/**
 * Premium 3-section coach output: today, this week, nutrition tip.
 */
export function generateCoachPremium(state: AppState): {
  recommendation: string;
  weeklyInsight: string;
  nutritionTip: string;
} {
  const days = lastNDates(7);
  const today = days[days.length - 1];
  const todayTotals = dayTotals(state.entries, today);
  const { goals } = state;

  // Today recommendation
  let recommendation = "Stay consistent — log your next meal to keep momentum.";
  if (todayTotals.protein < goals.protein && todayTotals.count > 0) {
    const gap = Math.round(goals.protein - todayTotals.protein);
    recommendation = `Adding ${gap}g more protein today could improve recovery.`;
  } else if ((state.water[today] ?? 0) < goals.water * 0.5) {
    recommendation = "Drink 2 glasses of water in the next hour to hit your hydration target.";
  } else if (todayTotals.calories > goals.calories) {
    recommendation = "You're over your calorie goal — opt for a lighter dinner tonight.";
  } else if (todayTotals.calories > 0 && todayTotals.calories < goals.calories * 0.4) {
    recommendation = "You're under-fueled — add a balanced snack to reach your goal.";
  }

  // Weekly insight (trend)
  const recentWater = days.slice(-3).map((d) => state.water[d] ?? 0);
  const earlierWater = days.slice(0, 4).map((d) => state.water[d] ?? 0);
  const recentAvg = recentWater.reduce((a, b) => a + b, 0) / 3;
  const earlierAvg = earlierWater.reduce((a, b) => a + b, 0) / 4 || 1;
  const diff = Math.round(((recentAvg - earlierAvg) / earlierAvg) * 100);
  let weeklyInsight = "Keep logging consistently to unlock weekly trends.";
  if (state.entries.length >= 5) {
    if (diff > 5) weeklyInsight = `Your water intake has increased by ${diff}% this week.`;
    else if (diff < -5) weeklyInsight = `Water intake dipped ${Math.abs(diff)}% this week — let's bounce back.`;
    else {
      const avgScore = Math.round(days.reduce((a, d) => a + calculateHealthScore(state, d), 0) / 7);
      weeklyInsight = `Your 7-day health score averages ${avgScore}/100 — steady progress.`;
    }
  }

  // Nutrition tip rotates by day
  const tips = [
    "Breakfast is your healthiest meal this week — keep it protein-forward.",
    "Swap refined carbs for whole grains to extend energy through the afternoon.",
    "Add a handful of leafy greens to lunch for a fiber & micronutrient boost.",
    "Pair every snack with protein to avoid energy crashes.",
    "Eat the rainbow — aim for 3 different colored vegetables today.",
    "Front-load calories early: bigger breakfast, lighter dinner improves sleep.",
    "Drink a glass of water before each meal to support digestion.",
  ];
  const nutritionTip = tips[new Date().getDay()];

  return { recommendation, weeklyInsight, nutritionTip };
}

// Aggregations for weekly progress
export function weeklyAverages(state: AppState) {
  const days = lastNDates(7);
  const daily = days.map((d) => {
    const t = dayTotals(state.entries, d);
    return {
      date: d,
      day: new Date(d).toLocaleDateString("en-US", { weekday: "short" }),
      calories: t.calories,
      protein: Math.round(t.protein),
      water: state.water[d] ?? 0,
      score: calculateHealthScore(state, d),
    };
  });
  const avg = (k: "calories" | "protein" | "water" | "score") =>
    Math.round(daily.reduce((a, b) => a + b[k], 0) / 7);
  return {
    daily,
    avgCalories: avg("calories"),
    avgProtein: avg("protein"),
    avgWater: avg("water"),
    avgScore: avg("score"),
  };
}

export function weightSeries(state: AppState) {
  // Show last 30 days. Fill gaps with last-known weight (carry forward).
  if (state.weights.length === 0) return [];
  const sorted = [...state.weights].sort((a, b) => a.date.localeCompare(b.date));
  const days = lastNDates(30);
  const map = new Map(sorted.map((w) => [w.date, w.weight]));
  let last = sorted[0].weight;
  // walk forward from earliest date in window
  return days.map((d) => {
    const w = map.get(d);
    if (w !== undefined) last = w;
    return {
      date: d,
      label: new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      weight: last,
    };
  });
}

export { type Goals };