import { FOOD_DB } from "@/lib/food-db";
import { mealFromTime } from "@/lib/meal-time";
import { logFood } from "@/lib/store";
import { toast } from "sonner";

const QUICK_IDS = [
  { id: "fr1", label: "Apple", emoji: "🍎" },
  { id: "fr2", label: "Banana", emoji: "🍌" },
  { id: "fr3", label: "Mango", emoji: "🥭" },
  { id: "gr1", label: "Rice", emoji: "🍚" },
  { id: "pr1", label: "Chicken", emoji: "🍗" },
  { id: "pr2", label: "Egg", emoji: "🥚" },
  { id: "gr5", label: "Bread", emoji: "🍞" },
] as const;

export function QuickAddBar() {
  function quickAdd(foodId: string, label: string) {
    const food = FOOD_DB.find((f) => f.id === foodId);
    if (!food) return;
    const meal = mealFromTime();
    logFood(food, meal, 1);
    toast.success(`Added ${label} to ${meal} (+${food.calories} kcal)`, {
      className: "animate-in slide-in-from-top-2",
    });
  }

  return (
    <div className="space-y-2">
      <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Quick Add</p>
      <div className="-mx-1 flex gap-2 overflow-x-auto pb-1 scrollbar-none">
        {QUICK_IDS.map(({ id, label, emoji }) => (
          <button
            key={id}
            type="button"
            onClick={() => quickAdd(id, label)}
            className="flex shrink-0 flex-col items-center gap-1 rounded-2xl bg-card px-3 py-2.5 shadow-soft transition-transform active:scale-95"
            aria-label={`Quick add ${label}`}
          >
            <span className="text-xl" aria-hidden>
              {emoji}
            </span>
            <span className="text-[11px] font-bold text-foreground">{label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
