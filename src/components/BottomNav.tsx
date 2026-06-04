import { Link, useRouterState } from "@tanstack/react-router";
import { Home, History, ChefHat, Settings, Plus } from "lucide-react";

type Tab = {
  to: "/" | "/history" | "/add" | "/recipes" | "/settings";
  label: string;
  icon: typeof Home;
  fab?: boolean;
};

const tabs: Tab[] = [
  { to: "/", label: "Home", icon: Home },
  { to: "/history", label: "History", icon: History },
  { to: "/add", label: "Add", icon: Plus, fab: true },
  { to: "/recipes", label: "Recipes", icon: ChefHat },
  { to: "/settings", label: "Settings", icon: Settings },
];

export function BottomNav() {
  const { location } = useRouterState();
  const path = location.pathname;
  return (
    <nav
      className="fixed bottom-0 left-1/2 z-50 w-full max-w-md -translate-x-1/2 px-3 pb-3 pt-2"
      aria-label="Main navigation"
    >
      <div className="relative flex items-end justify-around rounded-3xl border border-border bg-card/85 px-2 py-2 shadow-elevated backdrop-blur-xl">
        {tabs.map(({ to, label, icon: Icon, fab }) => {
          const active = to === "/" ? path === "/" : path.startsWith(to);
          if (fab) {
            return (
              <Link
                key={to}
                to={to}
                aria-label={label}
                aria-current={active ? "page" : undefined}
                className="-mt-7 flex size-14 items-center justify-center rounded-full gradient-primary text-primary-foreground shadow-glow transition-transform active:scale-90"
              >
                <Icon className="size-6" strokeWidth={2.6} />
              </Link>
            );
          }
          return (
            <Link
              key={to}
              to={to}
              aria-label={label}
              aria-current={active ? "page" : undefined}
              className={`group relative flex flex-1 flex-col items-center gap-0.5 rounded-2xl px-2 py-1.5 transition-all ${
                active ? "text-primary" : "text-muted-foreground"
              }`}
            >
              {active && (
                <span
                  className="absolute -top-1 size-1.5 rounded-full bg-primary shadow-[0_0_8px_oklch(0.74_0.17_152)]"
                  aria-hidden
                />
              )}
              <Icon
                className={`size-5 transition-transform ${active ? "scale-110" : "group-hover:scale-110"}`}
                strokeWidth={active ? 2.6 : 2.2}
              />
              <span className="text-[10px] font-semibold">{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
