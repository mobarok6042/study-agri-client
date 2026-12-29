import { useCallback, useEffect, useState } from "react";
import { Navigate, NavLink, Outlet, useNavigate, useSearchParams } from "react-router-dom";
import { BadgeDollarSign, Coins, FlaskConical, House, Info, List, Menu, Plus, Receipt, X } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import FarmForm from "@/components/FarmForm.jsx";
import FarmPhotos from "@/components/FarmPhotos.jsx";
import { api } from "@/lib/api.js";
import { authClient, SIGN_IN_REQUIRED_MESSAGE } from "@/lib/auth-client.js";
import { cn } from "@/lib/utils";

// Sidebar sections. Each item goes to one dashboard page.
const menuGroups = [
  {
    title: "Farm",
    items: [
      { path: "profile", label: "Farm profile", icon: House },
      { path: "farm-details", label: "Farm details", icon: Info },
    ],
  },
  {
    title: "Cattle",
    items: [
      { path: "add-cattle", label: "Add cattle", icon: Plus },
      { path: "cattle-list", label: "Cattle list", icon: List },
      { path: "sell-cattle", label: "Sell cattle", icon: BadgeDollarSign },
      { path: "sold-cattle", label: "Sold cattle", icon: Receipt },
    ],
  },
  {
    title: "Feed",
    items: [
      { path: "ingredients", label: "Food ingredient prices", icon: Coins },
      { path: "concentrate", label: "Concentrated meal", icon: FlaskConical },
    ],
  },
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

// Live date and time for the top bar. Its own component, so only it re-renders each tick.
function DateTimeBanner() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(timer);
  }, []);

  return (
    <time
      dateTime={now.toISOString()}
      className="inline-flex items-center gap-2 rounded-full bg-accent px-3 py-1 text-sm font-medium text-accent-foreground tabular-nums"
    >
      <span className="size-1.5 rounded-full bg-[#36a269]" aria-hidden="true" />
      {now.toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short", year: "numeric" })}
      {" · "}
      {now.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" })}
    </time>
  );
}

// "Good morning" / "Good afternoon" / "Good evening", by the hour on the device.
function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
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

  const initials = farm.farmName
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div className="app-content mx-auto grid w-[min(1200px,94%)] gap-6 py-8 md:grid-cols-[260px_1fr]">
      <div className="glass flex items-center justify-between gap-3 rounded-2xl p-3 md:hidden">
        <p className="truncate px-1 text-sm font-semibold text-brand">{farm.farmName}</p>
        <button
          type="button"
          aria-label={menuOpen ? "Close dashboard menu" : "Open dashboard menu"}
          aria-expanded={menuOpen}
          aria-controls="dashboard-menu"
          onClick={() => setMenuOpen((open) => !open)}
          className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl border bg-background/60 text-brand"
        >
          {menuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>

      <aside
        id="dashboard-menu"
        className={cn("glass h-fit rounded-2xl p-3 md:sticky md:top-24", menuOpen ? "block" : "hidden md:block")}
      >
        {/* Farm card: the farm's identity at the top of the menu. */}
        <div className="mb-4 flex items-center gap-3 rounded-xl bg-gradient-to-br from-[#36a269] to-[#0f3d2e] p-3 text-white shadow-md">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-white/20 text-base font-bold">
            {initials}
          </div>
          <div className="min-w-0">
            <p className="truncate font-semibold">{farm.farmName}</p>
            <p className="truncate text-xs text-white/75">{farm.location}</p>
          </div>
        </div>

        <nav className="space-y-4" aria-label="Farm dashboard">
          {menuGroups.map((group) => (
            <div key={group.title}>
              <p className="mb-1 px-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                {group.title}
              </p>
              <div className="flex flex-col gap-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.path}
                      to={`/dashboard/${item.path}?type=${type}`}
                      onClick={() => setMenuOpen(false)}
                      className={({ isActive }) =>
                        cn(
                          "group flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-colors",
                          isActive
                            ? "bg-primary text-primary-foreground shadow-sm"
                            : "text-foreground/80 hover:bg-accent hover:text-foreground"
                        )
                      }
                    >
                      <Icon className="size-4 shrink-0" />
                      {item.label}
                    </NavLink>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>
      </aside>

      <div className="min-w-0 space-y-6">
        {/* Top bar: greeting, date and time, and the cow / goat switch. */}
        <div className="glass flex flex-wrap items-center justify-between gap-4 rounded-2xl p-4">
          <div className="min-w-0">
            <p className="text-sm text-muted-foreground">{greeting()}, {farm.ownerName}</p>
            <div className="mt-1">
              <DateTimeBanner />
            </div>
          </div>
          <div className="inline-flex rounded-full bg-muted p-1" role="group" aria-label="Choose animal type">
            {[
              { value: "cow", label: "🐄 Cows" },
              { value: "goat", label: "🐐 Goats" },
            ].map((option) => (
              <button
                key={option.value}
                type="button"
                aria-pressed={type === option.value}
                onClick={() => setType(option.value)}
                className={cn(
                  "rounded-full px-4 py-1.5 text-sm font-semibold transition",
                  type === option.value
                    ? "bg-card text-brand shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {option.label}
              </button>
            ))}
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
