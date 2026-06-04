import type { AppState } from "./store";
import { FOOD_DB, type CategorizedFood } from "./food-db";
import {
  calculateHealthScore,
  dayTotals,
  getStreaks,
  lastNDates,
} from "./health";

export interface Insight {
  id: string;
  kind: "positive" | "warning" | "tip" | "info";
  title: string;
  text: string;
}

/** Personalized AI Coach insights drawn from full state. */
export function generateInsights(state: AppState): Insight[] {
  const tips: Insight[] = [];
  const days = lastNDates(7);
  const today = days[days.length - 1];
  const todayTotals = dayTotals(state.entries, today);
  const { goals } = state;

  // 1. Protein trend
  const proteinAvg =
    days.reduce((a, d) => a + dayTotals(state.entries, d).protein, 0) / 7;
  const proteinGap = goals.protein - proteinAvg;
  if (proteinGap > 15 && proteinAvg > 0) {
    tips.push({
      id: "protein-gap",
      kind: "warning",
      title: "Protein below target",
      text: `You're averaging ${Math.round(proteinGap)}g less protein than your target each day.`,
    });
  } else if (proteinAvg >= goals.protein * 0.95 && proteinAvg > 0) {
    tips.push({
      id: "protein-on",
      kind: "positive",
      title: "Protein on target",
      text: `Great work — you're hitting ${Math.round(proteinAvg)}g of protein on average.`,
    });
  }

  // 2. Hydration trend
  const recentW = days.slice(-3).reduce((a, d) => a + (state.water[d] ?? 0), 0) / 3;
  const earlierW = days.slice(0, 4).reduce((a, d) => a + (state.water[d] ?? 0), 0) / 4 || 1;
  const waterDelta = Math.round(((recentW - earlierW) / earlierW) * 100);
  if (waterDelta > 5) {
    tips.push({
      id: "water-up",
      kind: "positive",
      title: "Hydration is improving",
      text: `Water intake is up ${waterDelta}% versus earlier this week — keep it up.`,
    });
  } else if (recentW < goals.water * 0.6) {
    tips.push({
      id: "water-low",
      kind: "warning",
      title: "Hydration is low",
      text: `You're averaging just ${recentW.toFixed(1)} glasses recently. Aim for a glass with every meal.`,
    });
  }

  // 3. Snacks excess
  const snackCals = state.entries
    .filter((e) => days.includes(e.date) && e.meal === "Snacks")
    .reduce((a, e) => a + e.calories, 0);
  const totalCals =
    days.reduce((a, d) => a + dayTotals(state.entries, d).calories, 0) || 1;
  const snackPct = (snackCals / totalCals) * 100;
  if (snackPct > 30) {
    tips.push({
      id: "snacks",
      kind: "tip",
      title: "Watch snack calories",
      text: `${Math.round(snackPct)}% of your calories this week came from snacks. Most excess calories come from snacks — try a protein-forward swap.`,
    });
  }

  // 4. Weight trend forecast
  const sorted = [...state.weights].sort((a, b) => a.date.localeCompare(b.date));
  if (sorted.length >= 2) {
    const first = sorted[0];
    const last = sorted[sorted.length - 1];
    const daysSpan = Math.max(
      1,
      (new Date(last.date).getTime() - new Date(first.date).getTime()) / 86400000,
    );
    const weeklyRate = ((last.weight - first.weight) / daysSpan) * 7;
    const direction = state.profile.goalWeight < state.profile.startingWeight ? -1 : 1;
    const goingRightWay = Math.sign(weeklyRate) === direction || weeklyRate === 0;
    const remaining = state.profile.goalWeight - last.weight;
    if (goingRightWay && Math.abs(weeklyRate) > 0.05) {
      const weeksToGoal = Math.abs(remaining / weeklyRate);
      if (Math.abs(remaining) < 0.2) {
        tips.push({
          id: "weight-goal",
          kind: "positive",
          title: "At your goal weight",
          text: `You've reached your goal weight of ${state.profile.goalWeight}kg. Time to set a new target!`,
        });
      } else if (weeksToGoal < 52) {
        tips.push({
          id: "weight-eta",
          kind: "positive",
          title: "On track to goal weight",
          text: `At your current pace you may reach your goal in ${Math.round(weeksToGoal)} weeks.`,
        });
      }
    } else if (!goingRightWay && Math.abs(weeklyRate) > 0.1) {
      tips.push({
        id: "weight-drift",
        kind: "warning",
        title: "Trending away from goal",
        text: `Your weight is moving ${weeklyRate > 0 ? "up" : "down"} by ${Math.abs(weeklyRate).toFixed(1)}kg per week — let's adjust intake.`,
      });
    }
  }

  // 5. Health score trend
  const scores = days.map((d) => calculateHealthScore(state, d));
  const firstScore = scores.slice(0, 3).reduce((a, b) => a + b, 0) / 3 || 0;
  const lastScore = scores.slice(-3).reduce((a, b) => a + b, 0) / 3 || 0;
  if (lastScore - firstScore > 5) {
    tips.push({
      id: "score-up",
      kind: "positive",
      title: "Health score climbing",
      text: `Your health score is up ${Math.round(lastScore - firstScore)} points this week.`,
    });
  }

  // 6. Calorie discipline
  if (todayTotals.calories > goals.calories * 1.1) {
    tips.push({
      id: "cal-over",
      kind: "warning",
      title: "Over your calorie target",
      text: `You've exceeded your daily calorie goal by ${Math.round(todayTotals.calories - goals.calories)} kcal today.`,
    });
  }

  if (tips.length === 0) {
    tips.push({
      id: "starter",
      kind: "info",
      title: "Let's get started",
      text: "Log a few meals and a glass of water — I'll start coaching once I see your patterns.",
    });
  }

  return tips.slice(0, 6);
}

/** Daily Health Report with strengths / improvements / actions. */
export interface DailyReport {
  date: string;
  score: number;
  calories: { value: number; goal: number; status: "low" | "ok" | "high" };
  protein: { value: number; goal: number; pct: number };
  water: { value: number; goal: number; pct: number };
  wellnessSummary: string;
  strengths: string[];
  improvements: string[];
  actions: string[];
}

export function generateDailyReport(state: AppState, date: string): DailyReport {
  const t = dayTotals(state.entries, date);
  const water = state.water[date] ?? 0;
  const { goals } = state;
  const score = calculateHealthScore(state, date);
  const calRatio = t.calories / Math.max(1, goals.calories);
  const proteinPct = Math.round((t.protein / Math.max(1, goals.protein)) * 100);
  const waterPct = Math.round((water / Math.max(1, goals.water)) * 100);

  const strengths: string[] = [];
  const improvements: string[] = [];
  const actions: string[] = [];

  if (proteinPct >= 90) strengths.push(`Protein at ${proteinPct}% of goal`);
  if (waterPct >= 90) strengths.push(`Hydration at ${waterPct}%`);
  if (calRatio >= 0.85 && calRatio <= 1.05) strengths.push("Calories within target range");
  if (t.meals.size >= 3) strengths.push("All major meals logged");

  if (proteinPct < 70) improvements.push("Protein intake below target");
  if (waterPct < 70) improvements.push("Hydration below recommended level");
  if (calRatio > 1.1) improvements.push("Calories over target");
  if (calRatio < 0.6 && t.count > 0) improvements.push("Calories under-fueling");

  if (proteinPct < 70) {
    const gap = Math.round(goals.protein - t.protein);
    actions.push(`Add ${gap}g of protein with a chicken breast, Greek yogurt, or eggs.`);
  }
  if (waterPct < 70) {
    const gap = Math.max(1, goals.water - water);
    actions.push(`Drink ${gap} more glass${gap > 1 ? "es" : ""} of water before bed.`);
  }
  if (calRatio > 1.1) actions.push("Choose a lighter dinner to balance today's calories.");
  if (calRatio < 0.6 && t.count > 0)
    actions.push("Add a balanced snack — peanut butter on toast or Greek yogurt with fruit.");
  if (strengths.length === 0 && actions.length === 0)
    actions.push("Log your next meal to keep building momentum.");

  let wellnessSummary = "Solid day overall — keep building consistency.";
  if (score >= 85) wellnessSummary = "Excellent day — you're hitting every key marker.";
  else if (score >= 70) wellnessSummary = "Strong day with a few small wins to chase.";
  else if (score >= 50) wellnessSummary = "Average day — a couple of tweaks unlock a higher score.";
  else if (score > 0) wellnessSummary = "Needs improvement — focus on the actions below to bounce back.";
  else wellnessSummary = "Nothing logged yet today.";

  return {
    date,
    score,
    calories: {
      value: t.calories,
      goal: goals.calories,
      status: calRatio > 1.05 ? "high" : calRatio < 0.85 ? "low" : "ok",
    },
    protein: { value: Math.round(t.protein), goal: goals.protein, pct: proteinPct },
    water: { value: water, goal: goals.water, pct: waterPct },
    wellnessSummary,
    strengths,
    improvements,
    actions,
  };
}

/** Smart meal recommendations from remaining macros. */
export interface MealSuggestion {
  food: CategorizedFood;
  reason: string;
  servings: number;
}

export function generateMealSuggestions(state: AppState, date: string): {
  remainingCalories: number;
  remainingProtein: number;
  remainingCarbs: number;
  remainingFat: number;
  suggestions: MealSuggestion[];
  focus: "protein" | "carbs" | "fat" | "calories" | "done";
} {
  const t = dayTotals(state.entries, date);
  const { goals } = state;
  const remCal = Math.max(0, goals.calories - t.calories);
  const remP = Math.max(0, goals.protein - t.protein);
  const remC = Math.max(0, goals.carbs - t.carbs);
  const remF = Math.max(0, goals.fat - t.fat);

  // Pick the macro with the largest *relative* deficit
  const deficits = {
    protein: remP / Math.max(1, goals.protein),
    carbs: remC / Math.max(1, goals.carbs),
    fat: remF / Math.max(1, goals.fat),
  };
  const focus =
    remCal <= 50
      ? "done"
      : (Object.entries(deficits).sort((a, b) => b[1] - a[1])[0][0] as
          | "protein"
          | "carbs"
          | "fat");

  const candidates = FOOD_DB.filter((f) => f.calories <= remCal + 50);
  let ranked: CategorizedFood[] = [];
  if (focus === "protein") {
    ranked = candidates
      .filter((f) => f.protein >= 8)
      .sort((a, b) => b.protein / b.calories - a.protein / a.calories);
  } else if (focus === "carbs") {
    ranked = candidates
      .filter((f) => f.carbs >= 10)
      .sort((a, b) => b.carbs / b.calories - a.carbs / a.calories);
  } else if (focus === "fat") {
    ranked = candidates
      .filter((f) => f.fat >= 5)
      .sort((a, b) => b.fat / b.calories - a.fat / a.calories);
  }

  const suggestions: MealSuggestion[] =
    focus === "done"
      ? []
      : ranked.slice(0, 4).map((f) => {
          const need =
            focus === "protein"
              ? remP
              : focus === "carbs"
              ? remC
              : focus === "fat"
              ? remF
              : remCal;
          const per =
            focus === "protein"
              ? f.protein
              : focus === "carbs"
              ? f.carbs
              : focus === "fat"
              ? f.fat
              : f.calories;
          const servings =
            per > 0
              ? Math.max(0.5, Math.min(3, Math.round((need / per) * 2) / 2))
              : 1;
          const reasonMap = {
            protein: `${(f.protein * servings).toFixed(0)}g protein per serving`,
            carbs: `${(f.carbs * servings).toFixed(0)}g carbs per serving`,
            fat: `${(f.fat * servings).toFixed(0)}g healthy fat per serving`,
            calories: `${Math.round(f.calories * servings)} balanced kcal`,
            done: "",
          };
          return { food: f, servings, reason: reasonMap[focus] };
        });

  return {
    remainingCalories: remCal,
    remainingProtein: Math.round(remP),
    remainingCarbs: Math.round(remC),
    remainingFat: Math.round(remF),
    suggestions,
    focus,
  };
}

/** Weekly AI Review */
export interface WeeklyReview {
  wins: string[];
  challenges: string[];
  recommendations: string[];
  metrics: {
    daysLogged: number;
    waterDelta: number;
    proteinDelta: number;
    scoreDelta: number;
  };
}

export function generateWeeklyReview(state: AppState): WeeklyReview {
  const days = lastNDates(7);
  const prev = lastNDates(14).slice(0, 7);

  const dailyT = days.map((d) => dayTotals(state.entries, d));
  const prevT = prev.map((d) => dayTotals(state.entries, d));
  const dailyW = days.map((d) => state.water[d] ?? 0);
  const prevW = prev.map((d) => state.water[d] ?? 0);

  const daysLogged = dailyT.filter((t) => t.count > 0).length;
  const proteinAvg = dailyT.reduce((a, t) => a + t.protein, 0) / 7;
  const prevProteinAvg = prevT.reduce((a, t) => a + t.protein, 0) / 7 || 1;
  const waterAvg = dailyW.reduce((a, b) => a + b, 0) / 7;
  const prevWaterAvg = prevW.reduce((a, b) => a + b, 0) / 7 || 1;
  const scoreAvg = days.reduce((a, d) => a + calculateHealthScore(state, d), 0) / 7;
  const prevScoreAvg =
    prev.reduce((a, d) => a + calculateHealthScore(state, d), 0) / 7 || 1;

  const waterDelta = Math.round(((waterAvg - prevWaterAvg) / prevWaterAvg) * 100);
  const proteinDelta = Math.round(((proteinAvg - prevProteinAvg) / prevProteinAvg) * 100);
  const scoreDelta = Math.round(scoreAvg - prevScoreAvg);

  const wins: string[] = [];
  const challenges: string[] = [];
  const recommendations: string[] = [];

  if (daysLogged >= 5) wins.push(`You logged food on ${daysLogged} out of 7 days.`);
  if (waterDelta > 5) wins.push(`Your hydration improved by ${waterDelta}%.`);
  if (proteinDelta > 5) wins.push(`Protein intake increased ${proteinDelta}% this week.`);
  if (scoreDelta > 3) wins.push(`Health score is up ${scoreDelta} points week-over-week.`);

  if (daysLogged < 5) challenges.push(`Only ${daysLogged} of 7 days had a meal logged.`);
  if (waterDelta < -5) challenges.push(`Hydration dropped ${Math.abs(waterDelta)}%.`);
  if (proteinAvg < state.goals.protein * 0.8)
    challenges.push(`Protein averaging ${Math.round(proteinAvg)}g — below ${state.goals.protein}g target.`);
  if (scoreDelta < -3) challenges.push(`Health score fell ${Math.abs(scoreDelta)} points.`);

  if (proteinAvg < state.goals.protein * 0.8)
    recommendations.push("Add a high-protein snack like Greek yogurt or a hard-boiled egg.");
  if (waterAvg < state.goals.water * 0.8)
    recommendations.push("Set 3 water reminders across the day to lift hydration.");
  if (daysLogged < 5)
    recommendations.push("Aim to log at least breakfast each morning — consistency beats perfection.");
  if (recommendations.length === 0)
    recommendations.push("Keep your current routine — it's working. Try adding one new food this week.");

  if (wins.length === 0 && challenges.length === 0)
    wins.push("You're just getting started — log this week to unlock insights.");

  return {
    wins,
    challenges,
    recommendations,
    metrics: { daysLogged, waterDelta, proteinDelta, scoreDelta },
  };
}

/** Achievements with progress percentages */
export interface Achievement {
  id: string;
  icon: string;
  title: string;
  description: string;
  progress: number; // 0-100
  unlocked: boolean;
}

export function getAchievements(state: AppState): Achievement[] {
  const streaks = getStreaks(state);
  const days = lastNDates(14);
  const avgScore = days.reduce((a, d) => a + calculateHealthScore(state, d), 0) / 14;
  const uniqueFoods = new Set(state.entries.map((e) => e.foodId)).size;
  const totalLogs = state.entries.length;
  const waterLogs = Object.values(state.water).reduce((a, b) => a + b, 0);

  const pct = (current: number, target: number) =>
    Math.min(100, Math.round((current / target) * 100));

  return [
    {
      id: "streak7",
      icon: "🔥",
      title: "7-Day Streak",
      description: "Log food 7 days in a row",
      progress: pct(streaks.logging, 7),
      unlocked: streaks.logging >= 7,
    },
    {
      id: "hydration",
      icon: "💧",
      title: "Hydration Hero",
      description: "Hit water goal 5 days in a row",
      progress: pct(streaks.water, 5),
      unlocked: streaks.water >= 5,
    },
    {
      id: "nutrition",
      icon: "🥗",
      title: "Nutrition Master",
      description: "Log 15 unique foods",
      progress: pct(uniqueFoods, 15),
      unlocked: uniqueFoods >= 15,
    },
    {
      id: "consistency",
      icon: "🏋️",
      title: "Consistency Champion",
      description: "Hit calorie goal 5 days running",
      progress: pct(streaks.calorie, 5),
      unlocked: streaks.calorie >= 5,
    },
    {
      id: "progress",
      icon: "📈",
      title: "Progress Maker",
      description: "Reach a 14-day average health score of 75",
      progress: pct(avgScore, 75),
      unlocked: avgScore >= 75,
    },
    {
      id: "centurion",
      icon: "💯",
      title: "Centurion",
      description: "Log 100 meals total",
      progress: pct(totalLogs, 100),
      unlocked: totalLogs >= 100,
    },
    {
      id: "ocean",
      icon: "🌊",
      title: "Ocean Drinker",
      description: "Log 200 glasses of water",
      progress: pct(waterLogs, 200),
      unlocked: waterLogs >= 200,
    },
  ];
}

/** Goal forecasting */
export interface GoalForecast {
  current: number;
  goal: number;
  starting: number;
  weeklyRate: number; // kg/week (signed)
  weeksToGoal: number | null;
  onTrack: boolean;
  message: string;
  progressPct: number; // 0-100 toward goal
}

export function forecastGoal(state: AppState): GoalForecast | null {
  const sorted = [...state.weights].sort((a, b) => a.date.localeCompare(b.date));
  const { profile } = state;
  if (sorted.length === 0) return null;
  const current = sorted[sorted.length - 1].weight;
  const starting = profile.startingWeight || sorted[0].weight;
  const goal = profile.goalWeight || current;
  const direction = goal < starting ? -1 : 1;

  // Progress
  const total = Math.abs(goal - starting) || 1;
  const moved = Math.abs(current - starting);
  const progressPct = Math.min(
    100,
    Math.max(0, Math.round((moved / total) * 100) * (Math.sign(current - starting) === direction ? 1 : 0)),
  );

  let weeklyRate = 0;
  let weeksToGoal: number | null = null;
  let onTrack = false;
  let message = "Log another weight entry to unlock a forecast.";

  if (sorted.length >= 2) {
    const first = sorted[0];
    const last = sorted[sorted.length - 1];
    const daysSpan = Math.max(
      1,
      (new Date(last.date).getTime() - new Date(first.date).getTime()) / 86400000,
    );
    weeklyRate = ((last.weight - first.weight) / daysSpan) * 7;
    const remaining = goal - current;
    onTrack = Math.sign(weeklyRate) === direction;

    if (Math.abs(remaining) < 0.2) {
      message = "You've reached your goal weight — time to set a new one!";
      weeksToGoal = 0;
      onTrack = true;
    } else if (onTrack && Math.abs(weeklyRate) > 0.05) {
      weeksToGoal = Math.abs(remaining / weeklyRate);
      message = `At your current pace you may reach your goal in ${Math.round(weeksToGoal)} weeks.`;
    } else if (!onTrack) {
      message = "Trending away from your goal — tighten calorie & protein targets.";
    } else {
      message = "Pace is too slow to estimate — keep logging weight weekly.";
    }
  }

  return {
    current,
    goal,
    starting,
    weeklyRate,
    weeksToGoal,
    onTrack,
    message,
    progressPct,
  };
}

/** Smart notifications */
export interface SmartNotification {
  id: string;
  icon: string;
  text: string;
  tone: "info" | "warning" | "positive";
  to?: string;
}

export function generateNotifications(state: AppState): SmartNotification[] {
  const date = lastNDates(1)[0];
  const t = dayTotals(state.entries, date);
  const water = state.water[date] ?? 0;
  const { goals } = state;
  const notes: SmartNotification[] = [];

  if (water === 0) {
    notes.push({
      id: "no-water",
      icon: "💧",
      text: "You haven't logged any water today.",
      tone: "warning",
    });
  }
  const proteinPct = Math.round((t.protein / Math.max(1, goals.protein)) * 100);
  if (proteinPct >= 50 && proteinPct < 100) {
    notes.push({
      id: "protein-progress",
      icon: "🥩",
      text: `Protein target is ${proteinPct}% complete.`,
      tone: "info",
    });
  }
  const calPct = t.calories / Math.max(1, goals.calories);
  if (calPct >= 0.85 && calPct <= 1.0) {
    notes.push({
      id: "cal-close",
      icon: "🎯",
      text: "You're close to today's calorie goal.",
      tone: "positive",
    });
  } else if (calPct > 1.0) {
    notes.push({
      id: "cal-over",
      icon: "🔥",
      text: `You're ${Math.round(t.calories - goals.calories)} kcal over today's goal.`,
      tone: "warning",
    });
  }
  const sorted = [...state.weights].sort((a, b) => a.date.localeCompare(b.date));
  if (sorted.length > 0) {
    const last = sorted[sorted.length - 1];
    const daysSince = Math.floor(
      (Date.now() - new Date(last.date).getTime()) / 86400000,
    );
    if (daysSince >= 3) {
      notes.push({
        id: "weight-missing",
        icon: "⚖️",
        text: `Weight log missing for ${daysSince} days.`,
        tone: "warning",
        to: "/journey",
      });
    }
  } else {
    notes.push({
      id: "weight-none",
      icon: "⚖️",
      text: "Add your first weight entry to unlock forecasting.",
      tone: "info",
      to: "/journey",
    });
  }
  if (t.count === 0) {
    notes.push({
      id: "no-meals",
      icon: "🍽️",
      text: "No meals logged yet today — start with breakfast.",
      tone: "info",
      to: "/add",
    });
  }
  return notes.slice(0, 4);
}

/** Health Journey aggregate stats */
export interface JourneyStats {
  startingWeight: number;
  currentWeight: number;
  goalWeight: number;
  totalCalories: number;
  totalWater: number;
  longestStreak: number;
  bestScore: number;
  totalDaysLogged: number;
  firstDate: string | null;
}

export function getJourneyStats(state: AppState): JourneyStats {
  const totalCalories = state.entries.reduce((a, e) => a + e.calories, 0);
  const totalWater = Object.values(state.water).reduce((a, b) => a + b, 0);
  const sorted = [...state.weights].sort((a, b) => a.date.localeCompare(b.date));
  const currentWeight = sorted.length ? sorted[sorted.length - 1].weight : state.profile.startingWeight;
  const dates = Array.from(new Set(state.entries.map((e) => e.date))).sort();

  // longest logging streak
  let longest = 0;
  let run = 0;
  let prev: Date | null = null;
  for (const d of dates) {
    const cur = new Date(d);
    if (prev && cur.getTime() - prev.getTime() === 86400000) run++;
    else run = 1;
    longest = Math.max(longest, run);
    prev = cur;
  }

  // best score across all logged dates
  const allDates = Array.from(new Set([...dates, ...Object.keys(state.water)]));
  const bestScore = allDates.reduce(
    (m, d) => Math.max(m, calculateHealthScore(state, d)),
    0,
  );

  return {
    startingWeight: state.profile.startingWeight,
    currentWeight,
    goalWeight: state.profile.goalWeight,
    totalCalories,
    totalWater,
    longestStreak: longest,
    bestScore,
    totalDaysLogged: dates.length,
    firstDate: dates[0] ?? null,
  };
}

/** Wellness scan 5-score breakdown (observational estimates only). */
export interface WellnessScores {
  hydration: number;
  energy: number;
  recovery: number;
  nutrition: number;
  overall: number;
}

export function deriveWellnessScores(state: AppState): WellnessScores {
  const date = lastNDates(1)[0];
  const t = dayTotals(state.entries, date);
  const water = state.water[date] ?? 0;
  const { goals } = state;
  const days = lastNDates(7);

  const hydration = Math.round(Math.min(100, (water / goals.water) * 100));
  const nutrition = Math.round(
    Math.min(100, (t.protein / Math.max(1, goals.protein)) * 60 + (t.meals.size / 3) * 40),
  );
  const proteinAvg = days.reduce((a, d) => a + dayTotals(state.entries, d).protein, 0) / 7;
  const recovery = Math.round(
    Math.min(100, (proteinAvg / Math.max(1, goals.protein)) * 70 + (water / goals.water) * 30),
  );
  const calRatio = t.calories / Math.max(1, goals.calories);
  const energy = Math.round(
    Math.max(
      0,
      Math.min(
        100,
        (1 - Math.abs(calRatio - 1) * 1.2) * 60 + (water / goals.water) * 40,
      ),
    ),
  );
  const overall = Math.round((hydration + nutrition + recovery + energy) / 4);
  return { hydration, energy, recovery, nutrition, overall };
}
