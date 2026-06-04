import { Outlet } from "@tanstack/react-router";
import { useEffect } from "react";
import { BottomNav } from "./BottomNav";
import { useStore, checkDateRollover } from "@/lib/store";
import { Toaster } from "@/components/ui/sonner";
import { Onboarding } from "./Onboarding";

export function AppShell() {
  const { state, hydrated } = useStore();
  useEffect(() => {
    if (hydrated) {
      if (state.darkMode) document.documentElement.classList.add("dark");
      else document.documentElement.classList.remove("dark");
    }
  }, [state.darkMode, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    checkDateRollover();
    const id = setInterval(checkDateRollover, 60_000);
    const onVisible = () => {
      if (document.visibilityState === "visible") checkDateRollover();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [hydrated]);

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto min-h-screen w-full max-w-md bg-background pb-28">
        <Outlet />
      </div>
      <BottomNav />
      <Toaster position="top-center" />
      {hydrated && !state.profile.onboarded && <Onboarding />}
    </div>
  );
}