import { FOOD_DB, type FoodCategory } from "./food-db";
import type { AppState, FoodItem } from "./store";
import type { Recipe } from "./store";

export type SearchableFood = FoodItem & {
  category: FoodCategory | "Custom" | "Recipes";
  isCustom?: boolean;
  isRecipe?: boolean;
};

export function recipeToFood(recipe: Recipe): SearchableFood {
  return {
    id: `recipe-${recipe.id}`,
    name: recipe.name,
    serving: recipe.serving,
    calories: recipe.calories,
    protein: recipe.protein,
    carbs: recipe.carbs,
    fat: recipe.fat,
    category: "Recipes",
    isRecipe: true,
  };
}

export function customToSearchable(f: FoodItem): SearchableFood {
  return {
    ...f,
    category: "Custom",
    isCustom: true,
  };
}

export function getAllSearchableFoods(state: AppState): SearchableFood[] {
  const builtins = FOOD_DB.map((f) => ({ ...f }));
  const custom = state.customFoods.map(customToSearchable);
  const recipes = state.recipes.map(recipeToFood);
  return [...custom, ...recipes, ...builtins];
}

export function searchFoods(
  state: AppState,
  query: string,
  category: FoodCategory | "Custom" | "Recipes" | "All",
): SearchableFood[] {
  const q = query.trim().toLowerCase();
  return getAllSearchableFoods(state).filter((f) => {
    if (category !== "All" && f.category !== category) return false;
    if (!q) return true;
    return (
      f.name.toLowerCase().includes(q) ||
      f.category.toLowerCase().includes(q) ||
      (f.brand?.toLowerCase().includes(q) ?? false) ||
      f.serving.toLowerCase().includes(q)
    );
  });
}

export function getSearchSuggestions(state: AppState, query: string, limit = 5): string[] {
  const q = query.trim().toLowerCase();
  if (!q) return state.recentSearches.slice(0, limit);
  const names = new Set<string>();
  for (const f of getAllSearchableFoods(state)) {
    if (f.name.toLowerCase().includes(q)) names.add(f.name);
    if (names.size >= limit) break;
  }
  return [...names].slice(0, limit);
}
