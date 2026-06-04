import { useRef, useCallback } from "react";
import { toast } from "sonner";
import type { LogEntry } from "@/lib/store";

const UNDO_MS = 5000;

export function useUndoDelete(removeEntry: (id: string) => void, restoreEntry: (e: LogEntry) => void) {
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingRef = useRef<LogEntry | null>(null);

  const deleteWithUndo = useCallback(
    (entry: LogEntry) => {
      if (timerRef.current) clearTimeout(timerRef.current);
      if (pendingRef.current) {
        removeEntry(pendingRef.current.id);
      }
      pendingRef.current = entry;
      removeEntry(entry.id);

      toast("Food removed.", {
        duration: UNDO_MS,
        action: {
          label: "Undo",
          onClick: () => {
            if (pendingRef.current?.id === entry.id) {
              restoreEntry(entry);
              pendingRef.current = null;
              if (timerRef.current) clearTimeout(timerRef.current);
              toast.success("Entry restored");
            }
          },
        },
      });

      timerRef.current = setTimeout(() => {
        pendingRef.current = null;
        timerRef.current = null;
      }, UNDO_MS);
    },
    [removeEntry, restoreEntry],
  );

  return { deleteWithUndo };
}
