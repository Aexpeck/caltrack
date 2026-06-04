import { useCallback, useEffect, useSyncExternalStore } from "react";

export type MealType = "Breakfast" | "Lunch" | "Dinner" | "Snacks";

export interface FoodItem {
  id: string;
  name: string;
  brand?: string;
  serving: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  isCustom?: boolean;
  isRecipe?: boolean;
}

export interface CustomFood extends FoodItem {
  isCustom: true;
  createdAt: number;
  updatedAt: number;
}

export interface RecipeIngredient {
  foodId: string;
  name: string;
  servings: number;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

export interface Recipe {
  id: string;
  name: string;
  serving: string;
  ingredients: RecipeIngredient[];
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  createdAt: number;
  updatedAt: number;
}

export type WeightGoalType = "lose" | "gain" | "maintain";

export interface WeightGoalSettings {
  type: WeightGoalType;
  currentWeight: number;
  targetWeight: number;
  weeklyGoal: number;
}

export interface LogEntry {
  id: string;
  foodId: string;
  name: string;
  meal: MealType;
  servings: number;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  date: string;
  loggedAt: number;
}

export interface Goals {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  water: number;
}

export interface WeightEntry {
  date: string;
  weight: number;
}

export interface Profile {
  heightCm: number;
  startingWeight: number;
  goalWeight: number;
  name?: string;
  age?: number;
  gender?: "male" | "female" | "other";
  activity?: "sedentary" | "light" | "moderate" | "very";
  onboarded?: boolean;
}

export interface CheckIn {
  mood: number;
  energy: number;
  sleep: number;
  stress: number;
  note?: string;
}

export interface AppState {
  goals: Goals;
  entries: LogEntry[];
  water: Record<string, number>;
  darkMode: boolean;
  weights: WeightEntry[];
  profile: Profile;
  checkIns: Record<string, CheckIn>;
  demoMode: boolean;
  customFoods: CustomFood[];
  recipes: Recipe[];
  recentSearches: string[];
  weightGoal: WeightGoalSettings;
  lastActiveDate: string;
}

const DEFAULT_GOALS: Goals = { calories: 2000, protein: 150, carbs: 250, fat: 65, water: 8 };

const DEFAULT_WEIGHT_GOAL: WeightGoalSettings = {
  type: "lose",
  currentWeight: 70,
  targetWeight: 68,
  weeklyGoal: 0.5,
};

const DEFAULT_STATE: AppState = {
  goals: DEFAULT_GOALS,
  entries: [],
  water: {},
  darkMode: false,
  weights: [],
  profile: { heightCm: 170, startingWeight: 70, goalWeight: 68 },
  checkIns: {},
  demoMode: false,
  customFoods: [],
  recipes: [],
  recentSearches: [],
  weightGoal: DEFAULT_WEIGHT_GOAL,
  lastActiveDate: localTodayKey(),
};

const KEY = "caltrack-ai-state-v1";

const DEV = import.meta.env.DEV;

function devLog(step: string, detail?: unknown) {
  if (!DEV) return;
  if (detail !== undefined) console.log(`[CalTrack] ${step}`, detail);
  else console.log(`[CalTrack] ${step}`);
}

/** Local calendar date (YYYY-MM-DD) — avoids UTC mismatch with History/Dashboard filters. */
export function todayKey() {
  return localTodayKey();
}

function localTodayKey() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function newEntryId() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `entry-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

let listeners: Array<() => void> = [];
let state: AppState = DEFAULT_STATE;
let hydrated = false;

function notify() {
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.push(listener);
  return () => {
    listeners = listeners.filter((l) => l !== listener);
  };
}

function getSnapshot(): AppState {
  return state;
}

function getServerSnapshot(): AppState {
  return DEFAULT_STATE;
}

function normalizeState(raw: Partial<AppState>): AppState {
  return {
    ...DEFAULT_STATE,
    ...raw,
    goals: { ...DEFAULT_GOALS, ...raw.goals },
    profile: { ...DEFAULT_STATE.profile, ...raw.profile },
    entries: Array.isArray(raw.entries) ? raw.entries : [],
    water: raw.water && typeof raw.water === "object" ? raw.water : {},
    customFoods: Array.isArray(raw.customFoods) ? raw.customFoods : [],
    recipes: Array.isArray(raw.recipes) ? raw.recipes : [],
    recentSearches: Array.isArray(raw.recentSearches) ? raw.recentSearches : [],
    weightGoal: { ...DEFAULT_WEIGHT_GOAL, ...raw.weightGoal },
    lastActiveDate: raw.lastActiveDate ?? localTodayKey(),
  };
}

function loadState(): AppState {
  if (typeof window === "undefined") return DEFAULT_STATE;
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { ...DEFAULT_STATE };
    return normalizeState(JSON.parse(raw));
  } catch {
    return { ...DEFAULT_STATE };
  }
}

function persist() {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
    devLog("localStorage Saved", { entries: state.entries.length });
  } catch (err) {
    devLog("localStorage Save Failed", err);
  }
  if (state.darkMode) document.documentElement.classList.add("dark");
  else document.documentElement.classList.remove("dark");
}

function setState(updater: (s: AppState) => AppState) {
  const next = updater(state);
  state = next;
  persist();
  devLog("State Updated", { entries: state.entries.length, today: todayKey() });
  notify();
}

/** Load persisted state before any write (prevents hydration overwriting new logs). */
export function ensureHydrated() {
  if (typeof window === "undefined") return;
  if (hydrated) return;
  state = loadState();
  hydrated = true;
  checkDateRollover();
  devLog("Store Hydrated", { entries: state.entries.length });
}

function setStateHydrated(updater: (s: AppState) => AppState) {
  ensureHydrated();
  setState(updater);
}

/**
 * Single source of truth for logging food — used by Quick Add, search, custom foods, and recipes.
 */
export function logFood(food: FoodItem, meal: MealType, servings: number): LogEntry {
  ensureHydrated();

  devLog("Food Selected", { id: food.id, name: food.name, servings });
  devLog("Meal Assigned", meal);

  const date = todayKey();
  const entry: LogEntry = {
    id: newEntryId(),
    foodId: food.id,
    name: food.name,
    meal,
    servings,
    calories: Math.round(food.calories * servings),
    protein: Math.round(food.protein * servings * 10) / 10,
    carbs: Math.round(food.carbs * servings * 10) / 10,
    fat: Math.round(food.fat * servings * 10) / 10,
    date,
    loggedAt: Date.now(),
  };

  devLog("Entry Created", entry);

  setStateHydrated((s) => ({
    ...s,
    entries: [entry, ...s.entries],
  }));

  return entry;
}

/** Detect calendar day change; daily logs are keyed by date so only metadata updates. */
export function checkDateRollover() {
  ensureHydrated();
  const today = todayKey();
  if (state.lastActiveDate !== today) {
    setState((s) => ({ ...s, lastActiveDate: today }));
  }
}

export function sumRecipeIngredients(ingredients: RecipeIngredient[]) {
  return ingredients.reduce(
    (acc, i) => ({
      calories: acc.calories + i.calories,
      protein: acc.protein + i.protein,
      carbs: acc.carbs + i.carbs,
      fat: acc.fat + i.fat,
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0 },
  );
}

export function useStore() {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  useEffect(() => {
    ensureHydrated();
    notify();
  }, []);

  const removeEntry = useCallback((id: string) => {
    setStateHydrated((s) => ({ ...s, entries: s.entries.filter((e) => e.id !== id) }));
  }, []);

  const restoreEntry = useCallback((entry: LogEntry) => {
    setStateHydrated((s) => {
      if (s.entries.some((e) => e.id === entry.id)) return s;
      return { ...s, entries: [entry, ...s.entries] };
    });
  }, []);

  const updateEntry = useCallback((id: string, servings: number) => {
    setStateHydrated((s) => ({
      ...s,
      entries: s.entries.map((e) => {
        if (e.id !== id) return e;
        const ratio = servings / e.servings;
        return {
          ...e,
          servings,
          calories: Math.round(e.calories * ratio),
          protein: Math.round(e.protein * ratio * 10) / 10,
          carbs: Math.round(e.carbs * ratio * 10) / 10,
          fat: Math.round(e.fat * ratio * 10) / 10,
        };
      }),
    }));
  }, []);

  const clearToday = useCallback(() => {
    const date = todayKey();
    setStateHydrated((s) => ({
      ...s,
      entries: s.entries.filter((e) => e.date !== date),
      water: { ...s.water, [date]: 0 },
    }));
  }, []);

  const addWater = useCallback((delta = 1) => {
    const date = todayKey();
    setStateHydrated((s) => ({
      ...s,
      water: { ...s.water, [date]: Math.max(0, (s.water[date] ?? 0) + delta) },
    }));
  }, []);

  const setGoals = useCallback((g: Partial<Goals>) => {
    setStateHydrated((s) => ({ ...s, goals: { ...s.goals, ...g } }));
  }, []);

  const toggleDark = useCallback(() => {
    setStateHydrated((s) => ({ ...s, darkMode: !s.darkMode }));
  }, []);

  const resetAll = useCallback(() => {
    setStateHydrated((s) => ({
      ...DEFAULT_STATE,
      darkMode: s.darkMode,
    }));
  }, []);

  const logWeight = useCallback((weight: number) => {
    const date = todayKey();
    setStateHydrated((s) => {
      const filtered = s.weights.filter((w) => w.date !== date);
      const next = [...filtered, { date, weight }].sort((a, b) => a.date.localeCompare(b.date));
      const starting = s.profile.startingWeight || weight;
      return {
        ...s,
        weights: next,
        profile: { ...s.profile, startingWeight: s.weights.length === 0 ? weight : starting },
        weightGoal: { ...s.weightGoal, currentWeight: weight },
      };
    });
  }, []);

  const setProfile = useCallback((p: Partial<Profile>) => {
    setStateHydrated((s) => ({ ...s, profile: { ...s.profile, ...p } }));
  }, []);

  const saveCheckIn = useCallback((c: CheckIn) => {
    const date = todayKey();
    setStateHydrated((s) => ({ ...s, checkIns: { ...s.checkIns, [date]: c } }));
  }, []);

  const setOnboarded = useCallback((profile: Partial<Profile>, goals: Partial<Goals>) => {
    setStateHydrated((s) => ({
      ...s,
      profile: { ...s.profile, ...profile, onboarded: true },
      goals: { ...s.goals, ...goals },
    }));
  }, []);

  const applyDemoData = useCallback((data: Partial<AppState>) => {
    setStateHydrated((s) => ({ ...s, ...data, demoMode: true }));
  }, []);

  const exitDemo = useCallback(() => {
    setStateHydrated((s) => ({
      ...DEFAULT_STATE,
      darkMode: s.darkMode,
    }));
  }, []);

  const saveCustomFood = useCallback(
    (food: Omit<CustomFood, "id" | "isCustom" | "createdAt" | "updatedAt"> & { id?: string }) => {
      const now = Date.now();
      setStateHydrated((s) => {
        if (food.id) {
          return {
            ...s,
            customFoods: s.customFoods.map((f) =>
              f.id === food.id
                ? {
                    ...f,
                    ...food,
                    isCustom: true as const,
                    updatedAt: now,
                  }
                : f,
            ),
          };
        }
        const item: CustomFood = {
          ...food,
          id: `custom-${crypto.randomUUID()}`,
          isCustom: true,
          createdAt: now,
          updatedAt: now,
        };
        return { ...s, customFoods: [item, ...s.customFoods] };
      });
    },
    [],
  );

  const deleteCustomFood = useCallback((id: string) => {
    setStateHydrated((s) => ({ ...s, customFoods: s.customFoods.filter((f) => f.id !== id) }));
  }, []);

  const saveRecipe = useCallback(
    (
      recipe: Omit<Recipe, "id" | "createdAt" | "updatedAt" | "calories" | "protein" | "carbs" | "fat"> & {
        id?: string;
      },
    ) => {
      const totals = sumRecipeIngredients(recipe.ingredients);
      const now = Date.now();
      const base = {
        ...recipe,
        calories: Math.round(totals.calories),
        protein: Math.round(totals.protein * 10) / 10,
        carbs: Math.round(totals.carbs * 10) / 10,
        fat: Math.round(totals.fat * 10) / 10,
        updatedAt: now,
      };
      setStateHydrated((s) => {
        if (recipe.id) {
          return {
            ...s,
            recipes: s.recipes.map((r) =>
              r.id === recipe.id ? { ...r, ...base, createdAt: r.createdAt } : r,
            ),
          };
        }
        const item: Recipe = {
          ...base,
          id: crypto.randomUUID(),
          createdAt: now,
        };
        return { ...s, recipes: [item, ...s.recipes] };
      });
    },
    [],
  );

  const deleteRecipe = useCallback((id: string) => {
    setStateHydrated((s) => ({ ...s, recipes: s.recipes.filter((r) => r.id !== id) }));
  }, []);

  const addRecentSearch = useCallback((term: string) => {
    const t = term.trim();
    if (!t) return;
    setStateHydrated((s) => ({
      ...s,
      recentSearches: [t, ...s.recentSearches.filter((x) => x.toLowerCase() !== t.toLowerCase())].slice(
        0,
        8,
      ),
    }));
  }, []);

  const setWeightGoal = useCallback((wg: Partial<WeightGoalSettings>) => {
    setStateHydrated((s) => ({ ...s, weightGoal: { ...s.weightGoal, ...wg } }));
  }, []);

  return {
    state: snapshot,
    hydrated,
    logFood,
    removeEntry,
    restoreEntry,
    updateEntry,
    clearToday,
    addWater,
    setGoals,
    toggleDark,
    resetAll,
    logWeight,
    setProfile,
    saveCheckIn,
    setOnboarded,
    applyDemoData,
    exitDemo,
    saveCustomFood,
    deleteCustomFood,
    saveRecipe,
    deleteRecipe,
    addRecentSearch,
    setWeightGoal,
  };
}

export function totalsForDate(entries: LogEntry[], date: string) {
  return entries
    .filter((e) => e.date === date)
    .reduce(
      (acc, e) => ({
        calories: acc.calories + e.calories,
        protein: acc.protein + e.protein,
        carbs: acc.carbs + e.carbs,
        fat: acc.fat + e.fat,
      }),
      { calories: 0, protein: 0, carbs: 0, fat: 0 },
    );
}
