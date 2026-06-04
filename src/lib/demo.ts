import type { AppState, LogEntry, WeightEntry, CheckIn } from "./store";
import { FOOD_DB } from "./food-db";

function dateKey(offsetDays: number) {
  const d = new Date();
  d.setDate(d.getDate() - offsetDays);
  return d.toISOString().slice(0, 10);
}

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

/** Generate 14 days of realistic example data. */
export function buildDemoData(): Partial<AppState> {
  const breakfast = FOOD_DB.filter((f) => /oat|egg|yogurt|toast|cereal|banana|apple|smoothie|pancake/i.test(f.name)).slice(0, 8);
  const lunch = FOOD_DB.filter((f) => /salad|chicken|rice|wrap|sandwich|bowl|pasta|quinoa/i.test(f.name)).slice(0, 10);
  const dinner = FOOD_DB.filter((f) => /salmon|chicken|steak|tofu|curry|stir|veget|pasta|potato/i.test(f.name)).slice(0, 10);
  const snacks = FOOD_DB.filter((f) => /almond|nut|berry|fruit|chocolate|protein|bar|cheese/i.test(f.name)).slice(0, 10);

  const fallback = FOOD_DB.slice(0, 20);
  const pickFrom = (arr: typeof FOOD_DB) => (arr.length ? pick(arr) : pick(fallback));

  const entries: LogEntry[] = [];
  const water: Record<string, number> = {};
  const checkIns: Record<string, CheckIn> = {};

  for (let i = 13; i >= 0; i--) {
    const date = dateKey(i);
    const meals: Array<[typeof FOOD_DB, "Breakfast" | "Lunch" | "Dinner" | "Snacks", number]> = [
      [breakfast, "Breakfast", 1],
      [lunch, "Lunch", 1],
      [dinner, "Dinner", 1],
      [snacks, "Snacks", Math.random() > 0.4 ? 1 : 0],
    ];
    meals.forEach(([arr, meal, count]) => {
      for (let n = 0; n < count; n++) {
        const f = pickFrom(arr);
        const servings = Math.random() > 0.5 ? 1 : 1.5;
        entries.push({
          id: `${date}-${meal}-${n}-${f.id}`,
          foodId: f.id,
          name: f.name,
          meal,
          servings,
          calories: Math.round(f.calories * servings),
          protein: Math.round(f.protein * servings * 10) / 10,
          carbs: Math.round(f.carbs * servings * 10) / 10,
          fat: Math.round(f.fat * servings * 10) / 10,
          date,
          loggedAt: Date.now() - i * 86400000,
        });
      }
    });
    water[date] = 5 + Math.floor(Math.random() * 5);
    if (i % 2 === 0) {
      checkIns[date] = {
        mood: 6 + Math.floor(Math.random() * 4),
        energy: 5 + Math.floor(Math.random() * 5),
        sleep: 5 + Math.floor(Math.random() * 5),
        stress: 2 + Math.floor(Math.random() * 5),
      };
    }
  }

  const weights: WeightEntry[] = [];
  let w = 74;
  for (let i = 13; i >= 0; i -= 2) {
    w -= 0.2 + Math.random() * 0.2;
    weights.push({ date: dateKey(i), weight: Math.round(w * 10) / 10 });
  }

  return {
    entries,
    water,
    checkIns,
    weights,
    profile: {
      heightCm: 175,
      startingWeight: 76,
      goalWeight: 70,
      name: "Alex",
      age: 28,
      gender: "male",
      activity: "moderate",
      onboarded: true,
    },
    goals: { calories: 2200, protein: 160, carbs: 260, fat: 70, water: 8 },
  };
}