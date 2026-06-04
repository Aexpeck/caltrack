import { useEffect, useMemo, useState } from "react";
import { Plus, Trash2, Search } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useStore, sumRecipeIngredients, type Recipe, type RecipeIngredient } from "@/lib/store";
import { getAllSearchableFoods } from "@/lib/food-search";
import { FOOD_DB } from "@/lib/food-db";

export function RecipeBuilderDialog({
  open,
  onOpenChange,
  editRecipe,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editRecipe?: Recipe | null;
}) {
  const { state, saveRecipe } = useStore();
  const [name, setName] = useState("");
  const [serving, setServing] = useState("1 serving");
  const [ingredients, setIngredients] = useState<RecipeIngredient[]>([]);
  const [pickerQuery, setPickerQuery] = useState("");
  const [nameError, setNameError] = useState("");

  useEffect(() => {
    if (open) {
      if (editRecipe) {
        setName(editRecipe.name);
        setServing(editRecipe.serving);
        setIngredients(editRecipe.ingredients);
      } else {
        setName("");
        setServing("1 serving");
        setIngredients([]);
      }
      setPickerQuery("");
      setNameError("");
    }
  }, [open, editRecipe]);

  const pickerResults = useMemo(() => {
    const q = pickerQuery.trim().toLowerCase();
    const foods = getAllSearchableFoods(state).filter((f) => !f.isRecipe);
    if (!q) return foods.slice(0, 8);
    return foods.filter((f) => f.name.toLowerCase().includes(q)).slice(0, 8);
  }, [state, pickerQuery]);

  const totals = useMemo(() => sumRecipeIngredients(ingredients), [ingredients]);

  function addIngredient(foodId: string, foodName: string, qty: number) {
    const base = FOOD_DB.find((f) => f.id === foodId) ?? state.customFoods.find((f) => f.id === foodId);
    if (!base) return;
    setIngredients((prev) => [
      ...prev,
      {
        foodId,
        name: foodName,
        servings: qty,
        calories: Math.round(base.calories * qty),
        protein: Math.round(base.protein * qty * 10) / 10,
        carbs: Math.round(base.carbs * qty * 10) / 10,
        fat: Math.round(base.fat * qty * 10) / 10,
      },
    ]);
    setPickerQuery("");
  }

  function updateQty(index: number, servings: number) {
    setIngredients((prev) =>
      prev.map((ing, i) => {
        if (i !== index) return ing;
        const base = FOOD_DB.find((f) => f.id === ing.foodId) ?? state.customFoods.find((f) => f.id === ing.foodId);
        if (!base) return ing;
        return {
          ...ing,
          servings,
          calories: Math.round(base.calories * servings),
          protein: Math.round(base.protein * servings * 10) / 10,
          carbs: Math.round(base.carbs * servings * 10) / 10,
          fat: Math.round(base.fat * servings * 10) / 10,
        };
      }),
    );
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) {
      setNameError("Recipe name is required.");
      return;
    }
    if (ingredients.length === 0) {
      setNameError("Add at least one ingredient.");
      return;
    }
    saveRecipe({
      id: editRecipe?.id,
      name: name.trim(),
      serving: serving.trim() || "1 serving",
      ingredients,
    });
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] overflow-y-auto rounded-3xl sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{editRecipe ? "Edit Recipe" : "Create Recipe"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <div className="space-y-1.5">
            <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Recipe Name
            </Label>
            <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Chicken Biryani" />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Serving Label
            </Label>
            <Input value={serving} onChange={(e) => setServing(e.target.value)} placeholder="1 plate" />
          </div>

          <div className="rounded-2xl bg-muted/50 p-3">
            <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
              Totals (auto)
            </p>
            <div className="mt-2 grid grid-cols-4 gap-2 text-center text-sm">
              <div>
                <p className="font-bold tabular-nums">{Math.round(totals.calories)}</p>
                <p className="text-[10px] text-muted-foreground">kcal</p>
              </div>
              <div>
                <p className="font-bold tabular-nums">{totals.protein}g</p>
                <p className="text-[10px] text-muted-foreground">P</p>
              </div>
              <div>
                <p className="font-bold tabular-nums">{totals.carbs}g</p>
                <p className="text-[10px] text-muted-foreground">C</p>
              </div>
              <div>
                <p className="font-bold tabular-nums">{totals.fat}g</p>
                <p className="text-[10px] text-muted-foreground">F</p>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Add ingredient
            </Label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={pickerQuery}
                onChange={(e) => setPickerQuery(e.target.value)}
                placeholder="Search food database..."
                className="pl-9"
              />
            </div>
            {pickerResults.length > 0 && pickerQuery && (
              <ul className="max-h-36 overflow-y-auto rounded-xl border border-border bg-card">
                {pickerResults.map((f) => (
                  <li key={f.id}>
                    <button
                      type="button"
                      onClick={() => addIngredient(f.id, f.name, 1)}
                      className="flex w-full items-center justify-between px-3 py-2 text-left text-sm hover:bg-muted"
                    >
                      <span className="font-medium">{f.name}</span>
                      <Plus className="size-4 text-primary" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {ingredients.length > 0 && (
            <ul className="space-y-2">
              {ingredients.map((ing, i) => (
                <li key={`${ing.foodId}-${i}`} className="flex items-center gap-2 rounded-xl bg-card p-2 shadow-soft">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{ing.name}</p>
                    <p className="text-[10px] text-muted-foreground">{ing.calories} kcal</p>
                  </div>
                  <input
                    type="number"
                    min={0.25}
                    step={0.25}
                    value={ing.servings}
                    onChange={(e) => updateQty(i, parseFloat(e.target.value) || 1)}
                    className="w-14 rounded-lg border border-border bg-background px-2 py-1 text-center text-sm"
                    aria-label={`Servings for ${ing.name}`}
                  />
                  <button
                    type="button"
                    onClick={() => setIngredients((prev) => prev.filter((_, j) => j !== i))}
                    className="flex size-8 items-center justify-center rounded-full bg-destructive/10 text-destructive"
                    aria-label={`Remove ${ing.name}`}
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          )}

          {nameError && (
            <p className="text-xs font-medium text-destructive" role="alert">
              {nameError}
            </p>
          )}

          <Button type="submit" className="w-full rounded-2xl gradient-primary">
            {editRecipe ? "Update Recipe" : "Save Recipe"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
