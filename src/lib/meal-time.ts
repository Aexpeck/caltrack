import type { MealType } from "./store";

/** Auto-assign meal from clock: workbook quick-add rules. */
export function mealFromTime(date = new Date()): MealType {
  const h = date.getHours();
  if (h < 11) return "Breakfast";
  if (h < 14) return "Lunch";
  if (h < 17) return "Snacks";
  return "Dinner";
}
