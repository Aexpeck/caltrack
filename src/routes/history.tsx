import { createFileRoute, Link } from "@tanstack/react-router";
import { Coffee, Soup, UtensilsCrossed, Cookie, Plus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useStore, todayKey, totalsForDate, type MealType } from "@/lib/store";
import { SwipeableEntry } from "@/components/SwipeableEntry";
import { useUndoDelete } from "@/hooks/useUndoDelete";

export const Route = createFileRoute("/history")({
  head: () => ({
    meta: [
      { title: "History — CalTrack AI" },
      { name: "description", content: "Today's meals and food entries." },
    ],
  }),
  component: History,
});

const MEAL_ICONS = {
  Breakfast: Coffee,
  Lunch: Soup,
  Dinner: UtensilsCrossed,
  Snacks: Cookie,
} as const;

function History() {
  const { state, removeEntry, restoreEntry, updateEntry, clearToday } = useStore();
  const { deleteWithUndo } = useUndoDelete(removeEntry, restoreEntry);
  const date = todayKey();
  const todayEntries = state.entries.filter((e) => e.date === date);
  const totals = totalsForDate(state.entries, date);
  const [editing, setEditing] = useState<string | null>(null);
  const [editServings, setEditServings] = useState(1);

  const grouped: Record<MealType, typeof todayEntries> = {
    Breakfast: [],
    Lunch: [],
    Dinner: [],
    Snacks: [],
  };
  todayEntries.forEach((e) => grouped[e.meal].push(e));

  function handleClear() {
    if (confirm("Clear all entries for today?")) {
      clearToday();
      toast.success("Daily history cleared");
    }
  }

  return (
    <div className="animate-slide-up space-y-5 p-5 pt-8">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">History</h1>
          <p className="text-sm text-muted-foreground">
            {new Date().toLocaleDateString("en-US", {
              weekday: "long",
              month: "long",
              day: "numeric",
            })}
          </p>
        </div>
        {todayEntries.length > 0 && (
          <button
            type="button"
            onClick={handleClear}
            className="rounded-full bg-destructive/10 px-3 py-1.5 text-xs font-bold text-destructive"
          >
            Clear day
          </button>
        )}
      </div>

      <div className="rounded-3xl gradient-hero p-5 text-primary-foreground shadow-glow">
        <p className="text-xs font-bold uppercase tracking-wider opacity-90">Total today</p>
        <p className="mt-1 text-4xl font-bold tabular-nums">{totals.calories}</p>
        <p className="text-xs opacity-90">calories from {todayEntries.length} entries</p>
        <div className="mt-3 grid grid-cols-3 gap-2 text-xs">
          <div className="rounded-xl bg-white/15 px-2 py-1.5 text-center backdrop-blur">
            <p className="font-bold">{Math.round(totals.protein)}g</p>
            <p className="opacity-80">Protein</p>
          </div>
          <div className="rounded-xl bg-white/15 px-2 py-1.5 text-center backdrop-blur">
            <p className="font-bold">{Math.round(totals.carbs)}g</p>
            <p className="opacity-80">Carbs</p>
          </div>
          <div className="rounded-xl bg-white/15 px-2 py-1.5 text-center backdrop-blur">
            <p className="font-bold">{Math.round(totals.fat)}g</p>
            <p className="opacity-80">Fat</p>
          </div>
        </div>
      </div>

      {todayEntries.length === 0 ? (
        <div className="rounded-3xl bg-card p-10 text-center shadow-soft">
          <div className="mx-auto mb-3 flex size-16 items-center justify-center rounded-3xl gradient-primary text-3xl shadow-glow">
            🍽️
          </div>
          <p className="text-base font-bold text-foreground">No meals logged yet.</p>
          <p className="mt-1 text-xs text-muted-foreground">Tap + to add your first meal.</p>
          <Link
            to="/add"
            className="mt-4 inline-flex items-center gap-2 rounded-2xl gradient-primary px-5 py-2.5 text-sm font-bold text-primary-foreground"
          >
            <Plus className="size-4" /> Add food
          </Link>
        </div>
      ) : (
        (Object.keys(grouped) as MealType[]).map((meal) => {
          const items = grouped[meal];
          if (items.length === 0) return null;
          const Icon = MEAL_ICONS[meal];
          const mealCals = items.reduce((s, i) => s + i.calories, 0);
          return (
            <div key={meal} className="space-y-2">
              <div className="flex items-center justify-between px-1">
                <div className="flex items-center gap-2">
                  <div className="flex size-7 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                    <Icon className="size-3.5" />
                  </div>
                  <h2 className="text-sm font-bold text-foreground">{meal}</h2>
                </div>
                <span className="text-xs font-bold text-muted-foreground">{mealCals} kcal</span>
              </div>
              <div className="space-y-2">
                {items.map((e) => (
                  <SwipeableEntry
                    key={e.id}
                    entry={e}
                    editing={editing === e.id}
                    editServings={editServings}
                    onEditStart={() => {
                      setEditing(e.id);
                      setEditServings(e.servings);
                    }}
                    onEditCancel={() => setEditing(null)}
                    onEditSave={() => {
                      updateEntry(e.id, editServings);
                      setEditing(null);
                      toast.success("Entry updated");
                    }}
                    onEditServingsChange={setEditServings}
                    onDelete={() => deleteWithUndo(e)}
                  />
                ))}
              </div>
            </div>
          );
        })
      )}

      <p className="text-center text-[10px] text-muted-foreground">
        Swipe left on mobile to delete · Hover trash on desktop
      </p>
    </div>
  );
}
