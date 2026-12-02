import { NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useSocket } from "../context/SocketContext";
import NotificationBell from "./NotificationBell";

export interface NavItem {
  to: string;
  label: string;
  end?: boolean;
}

export default function Layout({ title, links }: { title: string; links: NavItem[] }) {
  const { user, logout } = useAuth();
  const { connected } = useSocket();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="sticky top-0 z-[1100] border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-3 px-4 py-3">
          <h1 className="mr-2 text-lg font-semibold text-brand">{title}</h1>
          <nav className="flex flex-1 flex-wrap gap-1" aria-label="Navigation principale">
            {links.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.end}
                className={({ isActive }) =>
                  `rounded-lg px-3 py-1.5 text-sm font-medium ${isActive ? "bg-brand-light text-brand-dark" : "text-slate-600 hover:bg-slate-100"}`
                }
              >
                {l.label}
              </NavLink>
            ))}
          </nav>
          <span
            data-testid="live-indicator"
            className={`text-xs ${connected ? "text-emerald-600" : "text-slate-400"}`}
            title={connected ? "Mises à jour en direct actives" : "Hors ligne : rechargez la page"}
          >
            {connected ? "En direct" : "Hors ligne"}
          </span>
          <NotificationBell />
          <button type="button" className="btn-secondary" onClick={logout}>
            Se déconnecter{user ? ` (${user.nom})` : ""}
          </button>
        </div>
      </header>
      <main className="mx-auto max-w-5xl space-y-4 px-4 py-6">
        <Outlet />
      </main>
    </div>
  );
}
