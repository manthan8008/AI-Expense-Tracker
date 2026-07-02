import { Bot, CreditCard, FileText, Goal, LayoutDashboard, LogOut, Menu, Moon, Receipt, Settings, Sun, WalletCards, X } from "lucide-react";
import { useEffect, useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../features/auth/AuthContext";

const links = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/expenses", label: "Expenses", icon: CreditCard },
  { to: "/budgets", label: "Budgets", icon: WalletCards },
  { to: "/ai", label: "AI Assistant", icon: Bot },
  { to: "/receipts", label: "Receipts", icon: Receipt },
  { to: "/reports", label: "Reports", icon: FileText },
  { to: "/goals", label: "Goals", icon: Goal },
  { to: "/profile", label: "Profile", icon: Settings }
];

export function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [dark, setDark] = useState(() => localStorage.getItem("finpilot_theme") === "dark");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    localStorage.setItem("finpilot_theme", dark ? "dark" : "light");
  }, [dark]);

  useEffect(() => {
    setMobileNavOpen(false);
  }, [location.pathname]);

  const primaryMobileLinks = links.slice(0, 4);

  return (
    <div className="min-h-screen text-slate-900 dark:text-white">
      <aside className="fixed inset-y-4 left-4 z-20 hidden w-64 rounded-2xl glass p-4 lg:block">
        <div className="mb-8 flex items-center gap-3 px-2">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-slate-950 text-white dark:bg-white dark:text-slate-950">FP</div>
          <div>
            <p className="font-bold">FinPilot</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">AI finance tracker</p>
          </div>
        </div>
        <nav className="space-y-1">
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition ${
                  isActive ? "bg-slate-950 text-white dark:bg-white dark:text-slate-950" : "text-slate-600 hover:bg-white/70 dark:text-slate-300 dark:hover:bg-white/10"
                }`
              }
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>
      </aside>

      <div className="lg:pl-72">
        <header className="sticky top-0 z-10 mx-auto flex max-w-7xl items-center justify-between px-4 py-4 backdrop-blur md:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button className="btn-secondary h-10 w-10 px-0 lg:hidden" onClick={() => setMobileNavOpen(true)} aria-label="Open navigation">
              <Menu size={18} />
            </button>
            <div className="min-w-0">
              <p className="text-sm text-slate-500 dark:text-slate-400">Welcome back</p>
              <h1 className="truncate text-xl font-bold">{user?.name ?? "FinPilot"}</h1>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button className="btn-secondary h-10 w-10 px-0" onClick={() => setDark((value) => !value)} aria-label="Toggle theme">
              {dark ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <button
              className="btn-secondary h-10 w-10 px-0"
              onClick={() => {
                logout();
                navigate("/login");
              }}
              aria-label="Log out"
            >
              <LogOut size={18} />
            </button>
          </div>
        </header>
        <main className="mx-auto max-w-7xl px-4 pb-28 md:px-8 lg:pb-10">
          <Outlet />
        </main>
      </div>

      {mobileNavOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button className="absolute inset-0 bg-slate-950/45" onClick={() => setMobileNavOpen(false)} aria-label="Close navigation overlay" />
          <aside className="glass absolute inset-y-0 left-0 w-[min(320px,86vw)] rounded-r-2xl p-4">
            <div className="mb-6 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="grid h-10 w-10 place-items-center rounded-xl bg-slate-950 text-white dark:bg-white dark:text-slate-950">FP</div>
                <div>
                  <p className="font-bold">FinPilot</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">AI finance tracker</p>
                </div>
              </div>
              <button className="btn-secondary h-10 w-10 px-0" onClick={() => setMobileNavOpen(false)} aria-label="Close navigation">
                <X size={18} />
              </button>
            </div>
            <nav className="space-y-1">
              {links.map(({ to, label, icon: Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition ${
                      isActive ? "bg-slate-950 text-white dark:bg-white dark:text-slate-950" : "text-slate-600 hover:bg-white/70 dark:text-slate-300 dark:hover:bg-white/10"
                    }`
                  }
                >
                  <Icon size={18} />
                  {label}
                </NavLink>
              ))}
            </nav>
          </aside>
        </div>
      )}

      <nav className="fixed inset-x-3 bottom-3 z-30 grid grid-cols-4 gap-1 rounded-2xl border border-white/60 bg-white/85 p-2 shadow-soft backdrop-blur-xl dark:border-white/10 dark:bg-slate-950/85 lg:hidden">
        {primaryMobileLinks.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex min-h-14 flex-col items-center justify-center gap-1 rounded-xl px-1 text-[11px] font-semibold transition ${
                isActive ? "bg-slate-950 text-white dark:bg-white dark:text-slate-950" : "text-slate-500 dark:text-slate-300"
              }`
            }
          >
            <Icon size={18} />
            <span className="max-w-full truncate">{label === "AI Assistant" ? "AI" : label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
