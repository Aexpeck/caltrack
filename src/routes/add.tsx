import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Search, Plus, Minus, ArrowLeft, Check, Sparkles, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { CATEGORIES, type FoodCategory } from "@/lib/food-db";
import { useStore, logFood, type FoodItem, type MealType, type CustomFood } from "@/lib/store";
import { mealFromTime } from "@/lib/meal-time";
import { smartFoodInsights } from "@/lib/insights";
import { searchFoods, getSearchSuggestions, type SearchableFood } from "@/lib/food-search";
import { QuickAddBar } from "@/components/QuickAddBar";
import { CustomFoodDialog } from "@/components/CustomFoodDialog";
import { Badge } from "@/components/ui/badge";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export const Route = createFileRoute("/add")({
  head: () => ({
    meta: [
      { title: "Add Food — CalTrack AI" },
      { name: "description", content: "Search and log foods to your daily diary." },
    ],
  }),
  component: AddFood,
});

const MEALS: MealType[] = ["Breakfast", "Lunch", "Dinner", "Snacks"];
type FilterCategory = FoodCategory | "Custom" | "Recipes" | "All";
const FILTER_CATEGORIES: FilterCategory[] = ["All", "Custom", "Recipes", ...CATEGORIES];

function AddFood() {
  const { state, addRecentSearch, deleteCustomFood } = useStore();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<FilterCategory>("All");
  const [meal, setMeal] = useState<MealType>(() => mealFromTime());
  const [selected, setSelected] = useState<FoodItem | null>(null);
  const [servings, setServings] = useState(1);
  const [customOpen, setCustomOpen] = useState(false);
  const [editCustom, setEditCustom] = useState<CustomFood | null>(null);
  const [deleteCustomId, setDeleteCustomId] = useState<string | null>(null);

  const results = useMemo(
    () => searchFoods(state, query, category),
    [state, query, category],
  );

  const suggestions = useMemo(
    () => getSearchSuggestions(state, query),
    [state, query],
  );

  function selectFood(food: FoodItem) {
    setSelected(food);
    setMeal(mealFromTime());
    setServings(1);
  }

  function handleLog() {
    if (!selected) return;
    const entry = logFood(selected, meal, servings);
    addRecentSearch(selected.name);
    const tips = smartFoodInsights(state, entry);
    toast.success(`${selected.name} logged to ${meal}`, { description: tips[0] });
    if (tips[1]) setTimeout(() => toast(tips[1]), 600);
    setSelected(null);
    setServings(1);
    navigate({ to: "/history" });
  }

  function openCustom(edit?: CustomFood) {
    setEditCustom(edit ?? null);
    setCustomOpen(true);
  }

  if (selected) {
    return (
      <div className="animate-slide-up space-y-5 p-5 pt-8">
        <button
          type="button"
          onClick={() => setSelected(null)}
          className="flex items-center gap-1 text-sm font-semibold text-muted-foreground"
        >
          <ArrowLeft className="size-4" /> Back to search
        </button>

        <div className="rounded-3xl bg-card p-6 shadow-elevated">
          <div className="flex items-start gap-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              {selected.brand ?? "Food"}
            </p>
            {selected.isCustom && (
              <Badge variant="secondary" className="text-[10px]">
                Custom
              </Badge>
            )}
            {selected.isRecipe && (
              <Badge variant="secondary" className="text-[10px]">
                Recipe
              </Badge>
            )}
          </div>
          <h1 className="text-2xl font-bold text-foreground">{selected.name}</h1>
          <p className="mt-1 text-sm text-muted-foreground">Per {selected.serving}</p>

          <div className="mt-6 grid grid-cols-4 gap-2 text-center">
            <Nutrient label="kcal" value={Math.round(selected.calories * servings)} accent />
            <Nutrient label="Protein" value={`${Math.round(selected.protein * servings)}g`} />
            <Nutrient label="Carbs" value={`${Math.round(selected.carbs * servings)}g`} />
            <Nutrient label="Fat" value={`${Math.round(selected.fat * servings)}g`} />
          </div>
        </div>

        <div className="rounded-3xl bg-card p-5 shadow-soft">
          <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Meal</p>
          <div className="mt-3 grid grid-cols-4 gap-2">
            {MEALS.map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMeal(m)}
                className={`rounded-xl px-2 py-2 text-xs font-semibold transition-all ${
                  meal === m
                    ? "gradient-primary text-primary-foreground shadow-soft"
                    : "bg-muted text-muted-foreground"
                }`}
              >
                {m}
              </button>
            ))}
          </div>

          <div className="mt-5 flex items-center justify-between">
            <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Servings</p>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setServings((s) => Math.max(0.5, +(s - 0.5).toFixed(1)))}
                className="flex size-9 items-center justify-center rounded-full bg-muted"
                aria-label="Decrease servings"
              >
                <Minus className="size-4" />
              </button>
              <span className="w-10 text-center text-lg font-bold tabular-nums">{servings}</span>
              <button
                type="button"
                onClick={() => setServings((s) => +(s + 0.5).toFixed(1))}
                className="flex size-9 items-center justify-center rounded-full gradient-primary text-primary-foreground"
                aria-label="Increase servings"
              >
                <Plus className="size-4" />
              </button>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={handleLog}
          className="flex w-full items-center justify-center gap-2 rounded-2xl gradient-primary py-4 font-bold text-primary-foreground shadow-glow transition-transform active:scale-[0.98]"
        >
          <Check className="size-5" /> Log to {meal}
        </button>
      </div>
    );
  }

  return (
    <div className="animate-slide-up space-y-5 p-5 pt-8">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Add Food</h1>
        <p className="text-sm text-muted-foreground">Search, quick add, or create custom foods</p>
      </div>

      <button
        type="button"
        onClick={() => openCustom()}
        className="flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-primary/40 bg-accent/50 py-3.5 text-sm font-bold text-foreground transition-transform active:scale-[0.98]"
      >
        <Sparkles className="size-4 text-primary" />
        Create Custom Food
      </button>

      <QuickAddBar />

      <div className="relative">
        <Search className="absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <input
          autoFocus
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search for food..."
          aria-label="Search foods"
          className="w-full rounded-2xl border border-border bg-card py-3.5 pl-11 pr-4 text-sm font-medium text-foreground shadow-soft outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
        />
      </div>

      {(suggestions.length > 0 || (!query && state.recentSearches.length > 0)) && (
        <div className="space-y-1.5">
          <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
            {query ? "Suggestions" : "Recent searches"}
          </p>
          <div className="flex flex-wrap gap-2">
            {(query ? suggestions : state.recentSearches).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setQuery(s)}
                className="rounded-full bg-muted px-3 py-1 text-xs font-semibold text-foreground"
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="-mx-5 overflow-x-auto px-5 scrollbar-none">
        <div className="flex gap-2 pb-1">
          {FILTER_CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCategory(c)}
              className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-bold transition-all ${
                category === c
                  ? "gradient-primary text-primary-foreground shadow-soft"
                  : "bg-card text-muted-foreground shadow-soft"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        {results.map((f) => (
          <FoodRow
            key={f.id}
            food={f}
            onSelect={() => selectFood(f)}
            onEditCustom={
              f.isCustom
                ? () => {
                    const cf = state.customFoods.find((c) => c.id === f.id);
                    if (cf) openCustom(cf);
                  }
                : undefined
            }
            onDeleteCustom={f.isCustom ? () => setDeleteCustomId(f.id) : undefined}
          />
        ))}
        {results.length === 0 && (
          <div className="rounded-3xl bg-card p-10 text-center shadow-soft">
            <div className="mx-auto mb-3 flex size-14 items-center justify-center rounded-2xl bg-muted text-3xl">
              🔍
            </div>
            <p className="text-sm font-bold text-foreground">No foods found.</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Try another search or create a custom food.
            </p>
            <button
              type="button"
              onClick={() => openCustom()}
              className="mt-4 rounded-2xl gradient-primary px-5 py-2.5 text-sm font-bold text-primary-foreground"
            >
              Create Custom Food
            </button>
          </div>
        )}
      </div>

      <CustomFoodDialog open={customOpen} onOpenChange={setCustomOpen} editFood={editCustom} />

      <AlertDialog open={!!deleteCustomId} onOpenChange={(o) => !o && setDeleteCustomId(null)}>
        <AlertDialogContent className="rounded-3xl">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete custom food?</AlertDialogTitle>
            <AlertDialogDescription>It will be removed from your library.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground"
              onClick={() => {
                if (deleteCustomId) {
                  deleteCustomFood(deleteCustomId);
                  toast.success("Custom food deleted");
                  setDeleteCustomId(null);
                }
              }}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function FoodRow({
  food,
  onSelect,
  onEditCustom,
  onDeleteCustom,
}: {
  food: SearchableFood;
  onSelect: () => void;
  onEditCustom?: () => void;
  onDeleteCustom?: () => void;
}) {
  return (
    <div className="flex gap-1">
      <button
        type="button"
        onClick={onSelect}
        className="flex min-w-0 flex-1 items-center justify-between rounded-2xl bg-card p-4 text-left shadow-soft transition-transform active:scale-[0.98]"
      >
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <p className="truncate font-semibold text-foreground">{food.name}</p>
            {food.isCustom && (
              <Badge variant="outline" className="h-5 text-[10px]">
                Custom
              </Badge>
            )}
            {food.isRecipe && (
              <Badge variant="outline" className="h-5 text-[10px]">
                Recipe
              </Badge>
            )}
          </div>
          <p className="text-xs text-muted-foreground">
            {food.serving} · {food.category}
          </p>
          <div className="mt-1 flex gap-2 text-[10px] font-semibold">
            <span className="text-protein">P {food.protein}g</span>
            <span className="text-carbs">C {food.carbs}g</span>
            <span className="text-fat">F {food.fat}g</span>
          </div>
        </div>
        <div className="ml-3 text-right">
          <p className="text-lg font-bold text-foreground">{food.calories}</p>
          <p className="text-[10px] uppercase text-muted-foreground">kcal</p>
        </div>
      </button>
      {onEditCustom && (
        <button
          type="button"
          onClick={onEditCustom}
          className="flex size-10 shrink-0 items-center justify-center self-center rounded-xl bg-muted"
          aria-label={`Edit ${food.name}`}
        >
          <Pencil className="size-3.5" />
        </button>
      )}
      {onDeleteCustom && (
        <button
          type="button"
          onClick={onDeleteCustom}
          className="flex size-10 shrink-0 items-center justify-center self-center rounded-xl bg-destructive/10 text-destructive"
          aria-label={`Delete ${food.name}`}
        >
          <Trash2 className="size-3.5" />
        </button>
      )}
    </div>
  );
}

function Nutrient({ label, value, accent }: { label: string; value: string | number; accent?: boolean }) {
  return (
    <div className={`rounded-xl p-2 ${accent ? "gradient-primary text-primary-foreground" : "bg-muted"}`}>
      <p className={`text-lg font-bold tabular-nums ${accent ? "" : "text-foreground"}`}>{value}</p>
      <p className={`text-[10px] uppercase ${accent ? "opacity-90" : "text-muted-foreground"}`}>{label}</p>
    </div>
  );
}
