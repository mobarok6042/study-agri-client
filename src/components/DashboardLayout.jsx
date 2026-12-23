import { useCallback, useEffect, useState } from "react";
import { Navigate, NavLink, Outlet, useNavigate, useSearchParams } from "react-router-dom";
import { BadgeDollarSign, Coins, FlaskConical, House, Info, List, Menu, Plus, Receipt, X } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import FarmForm from "@/components/FarmForm.jsx";
import FarmPhotos from "@/components/FarmPhotos.jsx";
import { api } from "@/lib/api.js";
import { authClient, SIGN_IN_REQUIRED_MESSAGE } from "@/lib/auth-client.js";
import { cn } from "@/lib/utils";

const menu = [
  { path: "profile", label: "Farm profile", icon: House },
  { path: "farm-details", label: "Farm details", icon: Info },
  { path: "add-cattle", label: "Add cattle", icon: Plus },
  { path: "cattle-list", label: "Cattle list", icon: List },
  { path: "sell-cattle", label: "Sell cattle", icon: BadgeDollarSign },
  { path: "sold-cattle", label: "Sold cattle", icon: Receipt },
  { path: "ingredients", label: "Update food ingredient price", icon: Coins },
  { path: "concentrate", label: "Make concentrated meal", icon: FlaskConical },
];

// The four most-used sections, for the bottom tab bar in the installed app. "More" opens the full menu.
const appTabs = [
  { path: "profile", label: "Farm", icon: House },
  { path: "cattle-list", label: "Cattle", icon: List },
  { path: "add-cattle", label: "Add", icon: Plus },
  { path: "sold-cattle", label: "Sold", icon: Receipt },
];

// Bottom tab bar, like a native app. Shown only when the site runs installed (see index.css).
function AppTabBar({ type, onMore }) {
  return (
    <nav aria-label="App sections" className="app-tabbar glass-strong fixed inset-x-0 bottom-0 z-40 border-t">
      <div className="grid grid-cols-5">
        {appTabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <NavLink
              key={tab.path}
              to={`/dashboard/${tab.path}?type=${type}`}
              className={({ isActive }) =>
                cn(
                  "flex flex-col items-center gap-1 py-2.5 text-[11px] font-medium",
                  isActive ? "text-primary" : "text-muted-foreground"
                )
              }
            >
              <Icon className="size-5" aria-hidden="true" />
              {tab.label}
            </NavLink>
          );
        })}
        <button
          type="button"
          onClick={onMore}
          className="flex flex-col items-center gap-1 py-2.5 text-[11px] font-medium text-muted-foreground"
        >
          <Menu className="size-5" aria-hidden="true" />
          More
        </button>
      </div>
    </nav>
  );
}

// Live date and time for the dashboard banner. Its own component, so only it re-renders each tick.
function DateTimeBanner() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(timer);
  }, []);

  return (
    <time
      dateTime={now.toISOString()}
      className="rounded-full bg-accent px-3 py-1 text-sm font-medium text-accent-foreground tabular-nums"
    >
      {now.toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short", year: "numeric" })}
      {" · "}
      {now.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" })}
    </time>
  );
}

export default function DashboardLayout() {
  const { data: session, isPending } = authClient.useSession();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const type = searchParams.get("type") === "goat" ? "goat" : "cow";

  const [farm, setFarm] = useState(undefined); // undefined = still loading, null = no farm yet
  const [loadError, setLoadError] = useState("");
  const [menuOpen, setMenuOpen] = useState(false); // phone only: the menu is hidden until the three-line button opens it

  const loadFarm = useCallback(async () => {
    const data = await api("/farm");
    setFarm(data.farm);
  }, []);

  useEffect(() => {
    if (!session) return;
    loadFarm().catch((err) => setLoadError(err.message));
  }, [session, loadFarm]);

  if (isPending) return <p className="py-24 text-center text-muted-foreground">Loading your dashboard...</p>;

  if (!session) {
    return <Navigate to="/signin" replace state={{ message: SIGN_IN_REQUIRED_MESSAGE }} />;
  }

  if (loadError) {
    return (
      <div className="mx-auto w-[min(760px,92%)] py-16">
        <Alert variant="destructive">
          <AlertDescription>{loadError}</AlertDescription>
        </Alert>
      </div>
    );
  }

  if (farm === undefined) {
    return <p className="py-24 text-center text-muted-foreground">Loading your farm...</p>;
  }

  // Signed in but no farm yet: show the master form.
  if (farm === null) {
    return (
      <div className="mx-auto w-[min(760px,92%)] py-12">
        <FarmForm onCreated={loadFarm} />
      </div>
    );
  }

  // Cow or goat opens the cattle list for that animal type.
  const setType = (value) => navigate(`/dashboard/cattle-list?type=${value}`);

  return (
    <div className="app-content mx-auto grid w-[min(1200px,94%)] gap-6 py-10 md:grid-cols-[250px_1fr]">
      <div className="glass flex items-center justify-between gap-3 rounded-xl p-3 md:hidden">
        <p className="truncate px-1 text-sm font-semibold text-brand">{farm.farmName}</p>
        <button
          type="button"
          aria-label={menuOpen ? "Close dashboard menu" : "Open dashboard menu"}
          aria-expanded={menuOpen}
          aria-controls="dashboard-menu"
          onClick={() => setMenuOpen((open) => !open)}
          className="inline-flex size-10 shrink-0 items-center justify-center rounded-lg border bg-background/60 text-brand"
        >
          {menuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>

      <aside
        id="dashboard-menu"
        className={cn("glass h-fit rounded-xl p-4 md:sticky md:top-24", menuOpen ? "block" : "hidden md:block")}
      >
        <p className="px-3 pb-3 text-sm font-semibold text-brand">{farm.farmName}</p>
        <nav className="flex flex-col gap-1" aria-label="Farm dashboard">
          {menu.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={`/dashboard/${item.path}?type=${type}`}
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) =>
                  cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                    isActive ? "bg-primary text-primary-foreground" : "hover:bg-accent"
                  )
                }
              >
                <Icon className="size-4 shrink-0" />
                {item.label}
              </NavLink>
            );
          })}
        </nav>
      </aside>

      <div className="min-w-0 space-y-6">
        <div className="glass flex flex-wrap items-center justify-between gap-3 rounded-xl p-3">
          <div className="flex flex-wrap items-center gap-3">
            <DateTimeBanner />
            <span className="px-2 text-sm font-medium text-muted-foreground">Showing</span>
          </div>
          <div className="flex gap-2" role="group" aria-label="Choose animal type">
            <Button
              variant={type === "cow" ? "default" : "outline"}
              aria-pressed={type === "cow"}
              onClick={() => setType("cow")}
            >
              🐄 Cow
            </Button>
            <Button
              variant={type === "goat" ? "default" : "outline"}
              aria-pressed={type === "goat"}
              onClick={() => setType("goat")}
            >
              🐐 Goat
            </Button>
          </div>
        </div>

        <Outlet context={{ farm, type, refreshFarm: loadFarm }} />

        <FarmPhotos />
      </div>

      <AppTabBar
        type={type}
        onMore={() => {
          setMenuOpen(true);
          document.getElementById("dashboard-menu")?.scrollIntoView({ behavior: "smooth", block: "start" });
        }}
      />
    </div>
  );
}
