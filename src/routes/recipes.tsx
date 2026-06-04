import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { ChefHat, Plus, Pencil, Trash2, Utensils } from "lucide-react";
import { toast } from "sonner";
import { useStore, logFood, type Recipe } from "@/lib/store";
import { RecipeBuilderDialog } from "@/components/RecipeBuilderDialog";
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
import { recipeToFood } from "@/lib/food-search";
import { mealFromTime } from "@/lib/meal-time";

export const Route = createFileRoute("/recipes")({
  head: () => ({
    meta: [
      { title: "Recipes — CalTrack AI" },
      { name: "description", content: "Create and manage custom recipes." },
    ],
  }),
  component: RecipesPage,
});

function RecipesPage() {
  const { state, deleteRecipe } = useStore();
  const [builderOpen, setBuilderOpen] = useState(false);
  const [editRecipe, setEditRecipe] = useState<Recipe | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  function openCreate() {
    setEditRecipe(null);
    setBuilderOpen(true);
  }

  function logRecipe(recipe: Recipe) {
    const food = recipeToFood(recipe);
    const meal = mealFromTime();
    logFood(food, meal, 1);
    toast.success(`Logged ${recipe.name} to ${meal}`, {
      description: `+${recipe.calories} kcal`,
    });
  }

  return (
    <div className="animate-slide-up space-y-5 p-5 pt-8">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Recipes</h1>
          <p className="text-sm text-muted-foreground">Build meals from your ingredients</p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="flex items-center gap-1.5 rounded-2xl gradient-primary px-4 py-2.5 text-sm font-bold text-primary-foreground shadow-glow"
        >
          <Plus className="size-4" /> New
        </button>
      </div>

      {state.recipes.length === 0 ? (
        <div className="rounded-3xl bg-card p-10 text-center shadow-soft">
          <div className="mx-auto mb-3 flex size-16 items-center justify-center rounded-3xl bg-muted text-3xl">
            <ChefHat className="size-8 text-muted-foreground" aria-hidden />
          </div>
          <p className="text-base font-bold text-foreground">No recipes created yet.</p>
          <p className="mt-1 text-xs text-muted-foreground">Create your first custom recipe.</p>
          <button
            type="button"
            onClick={openCreate}
            className="mt-4 rounded-2xl gradient-primary px-5 py-2.5 text-sm font-bold text-primary-foreground"
          >
            Create Recipe
          </button>
        </div>
      ) : (
        <ul className="space-y-3">
          {state.recipes.map((r) => (
            <li key={r.id} className="rounded-2xl bg-card p-4 shadow-soft">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <p className="font-bold text-foreground">{r.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {r.serving} · {r.ingredients.length} ingredients
                  </p>
                  <p className="mt-1 text-sm font-semibold tabular-nums text-primary">
                    {r.calories} kcal · P {r.protein}g · C {r.carbs}g · F {r.fat}g
                  </p>
                </div>
                <div className="flex shrink-0 gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      setEditRecipe(r);
                      setBuilderOpen(true);
                    }}
                    className="flex size-9 items-center justify-center rounded-full bg-muted"
                    aria-label={`Edit ${r.name}`}
                  >
                    <Pencil className="size-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteId(r.id)}
                    className="flex size-9 items-center justify-center rounded-full bg-destructive/10 text-destructive"
                    aria-label={`Delete ${r.name}`}
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </div>
              </div>
              <button
                type="button"
                onClick={() => logRecipe(r)}
                className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-accent py-2.5 text-sm font-bold text-accent-foreground"
              >
                <Utensils className="size-4" /> Log as meal
              </button>
            </li>
          ))}
        </ul>
      )}

      <Link
        to="/add"
        className="block rounded-2xl border border-dashed border-border p-4 text-center text-sm font-semibold text-muted-foreground"
      >
        Search foods to add as ingredients →
      </Link>

      <RecipeBuilderDialog open={builderOpen} onOpenChange={setBuilderOpen} editRecipe={editRecipe} />

      <AlertDialog open={!!deleteId} onOpenChange={(o) => !o && setDeleteId(null)}>
        <AlertDialogContent className="rounded-3xl">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete recipe?</AlertDialogTitle>
            <AlertDialogDescription>This cannot be undone.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground"
              onClick={() => {
                if (deleteId) {
                  deleteRecipe(deleteId);
                  toast.success("Recipe deleted");
                  setDeleteId(null);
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
