import { useRef, useState } from "react";
import { Trash2, Pencil, X, Check } from "lucide-react";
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
import type { LogEntry } from "@/lib/store";

const SWIPE_THRESHOLD = 72;

export function SwipeableEntry({
  entry,
  editing,
  editServings,
  onEditStart,
  onEditCancel,
  onEditSave,
  onEditServingsChange,
  onDelete,
}: {
  entry: LogEntry;
  editing: boolean;
  editServings: number;
  onEditStart: () => void;
  onEditCancel: () => void;
  onEditSave: () => void;
  onEditServingsChange: (v: number) => void;
  onDelete: () => void;
}) {
  const [offset, setOffset] = useState(0);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const startX = useRef(0);
  const dragging = useRef(false);

  function onTouchStart(e: React.TouchEvent) {
    startX.current = e.touches[0].clientX;
    dragging.current = true;
  }

  function onTouchMove(e: React.TouchEvent) {
    if (!dragging.current || editing) return;
    const dx = e.touches[0].clientX - startX.current;
    if (dx < 0) setOffset(Math.max(dx, -96));
    else setOffset(0);
  }

  function onTouchEnd() {
    dragging.current = false;
    if (offset < -SWIPE_THRESHOLD) setOffset(-80);
    else setOffset(0);
  }

  function handleDesktopDelete() {
    setConfirmOpen(true);
  }

  return (
    <>
      <div className="relative overflow-hidden rounded-2xl">
        <div
          className="absolute inset-y-0 right-0 flex w-20 items-center justify-center bg-destructive text-destructive-foreground"
          aria-hidden={offset === 0}
        >
          <button
            type="button"
            onClick={() => {
              setOffset(0);
              onDelete();
            }}
            className="flex size-full items-center justify-center"
            aria-label="Delete entry"
          >
            <Trash2 className="size-5" />
          </button>
        </div>

        <div
          className="group relative rounded-2xl bg-card p-3 shadow-soft transition-transform duration-200 ease-out"
          style={{ transform: `translateX(${offset}px)` }}
          onTouchStart={onTouchStart}
          onTouchMove={onTouchMove}
          onTouchEnd={onTouchEnd}
        >
          {editing ? (
            <div className="flex items-center gap-2">
              <div className="flex-1">
                <p className="text-sm font-semibold text-foreground">{entry.name}</p>
                <p className="text-xs text-muted-foreground">Servings</p>
                <input
                  type="number"
                  step="0.5"
                  min="0.5"
                  value={editServings}
                  onChange={(ev) => onEditServingsChange(parseFloat(ev.target.value) || 1)}
                  className="mt-1 w-24 rounded-lg border border-border bg-background px-2 py-1 text-sm"
                  aria-label="Edit servings"
                />
              </div>
              <button
                type="button"
                onClick={onEditSave}
                className="flex size-9 items-center justify-center rounded-full gradient-primary text-primary-foreground"
                aria-label="Save servings"
              >
                <Check className="size-4" />
              </button>
              <button
                type="button"
                onClick={onEditCancel}
                className="flex size-9 items-center justify-center rounded-full bg-muted"
                aria-label="Cancel edit"
              >
                <X className="size-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center justify-between">
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-foreground">{entry.name}</p>
                <p className="text-xs text-muted-foreground">
                  {entry.servings} serving{entry.servings !== 1 ? "s" : ""} ·
                  <span className="text-protein"> P {Math.round(entry.protein)}g</span> ·
                  <span className="text-carbs"> C {Math.round(entry.carbs)}g</span> ·
                  <span className="text-fat"> F {Math.round(entry.fat)}g</span>
                </p>
              </div>
              <div className="ml-2 flex items-center gap-1">
                <span className="mr-1 text-sm font-bold tabular-nums text-foreground">{entry.calories}</span>
                <button
                  type="button"
                  onClick={onEditStart}
                  className="flex size-8 items-center justify-center rounded-full bg-muted text-muted-foreground md:opacity-100"
                  aria-label={`Edit ${entry.name}`}
                >
                  <Pencil className="size-3.5" />
                </button>
                <button
                  type="button"
                  onClick={handleDesktopDelete}
                  className="hidden size-8 items-center justify-center rounded-full bg-destructive/10 text-destructive opacity-0 transition-opacity group-hover:opacity-100 md:flex"
                  aria-label={`Delete ${entry.name}`}
                >
                  <Trash2 className="size-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent className="rounded-3xl">
          <AlertDialogHeader>
            <AlertDialogTitle>Remove this food?</AlertDialogTitle>
            <AlertDialogDescription>
              {entry.name} will be removed from today&apos;s log. You can undo within 5 seconds.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => {
                setConfirmOpen(false);
                onDelete();
              }}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
