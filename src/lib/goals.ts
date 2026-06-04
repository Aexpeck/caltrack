import type { Goals, Profile } from "./store";

const ACTIVITY_MULT: Record<NonNullable<Profile["activity"]>, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  very: 1.725,
};

/** Mifflin-St Jeor BMR + activity multiplier. */
export function computePersonalizedGoals(p: {
  age: number;
  gender: "male" | "female" | "other";
  heightCm: number;
  weightKg: number;
  goalWeight: number;
  activity: NonNullable<Profile["activity"]>;
}): Goals {
  const { age, gender, heightCm, weightKg, goalWeight, activity } = p;
  const base =
    10 * weightKg + 6.25 * heightCm - 5 * age + (gender === "male" ? 5 : gender === "female" ? -161 : -78);
  let tdee = base * (ACTIVITY_MULT[activity] ?? 1.4);
  // Adjust for goal direction (~ -400 cut / +250 bulk)
  if (goalWeight < weightKg - 0.5) tdee -= 400;
  else if (goalWeight > weightKg + 0.5) tdee += 250;
  const calories = Math.max(1200, Math.round(tdee / 10) * 10);
  const protein = Math.round(weightKg * 1.8);
  const fat = Math.round((calories * 0.28) / 9);
  const carbs = Math.max(0, Math.round((calories - protein * 4 - fat * 9) / 4));
  return { calories, protein, carbs, fat, water: 8 };
}