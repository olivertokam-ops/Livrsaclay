import { useState } from "react";
import { patch } from "../lib/api";
import { formatDate } from "../lib/format";
import { useFetch } from "../lib/useFetch";
import { useSocketEvent } from "../lib/useSocketEvent";
import type { AppNotification } from "../types";

export default function NotificationBell() {
  const { data, setData } = useFetch<AppNotification[]>("/notifications");
  const [open, setOpen] = useState(false);

  useSocketEvent<{ notification: AppNotification }>("notification:new", ({ notification }) =>
    setData((prev) => [notification, ...(prev ?? [])]),
  );

  const items = data ?? [];
  const unread = items.filter((n) => !n.lue).length;

  async function markRead(n: AppNotification) {
    if (n.lue) return;
    try {
      await patch(`/notifications/${n.id}/read`);
      setData((prev) => (prev ? prev.map((x) => (x.id === n.id ? { ...x, lue: true } : x)) : prev));
    } catch {
      /* non bloquant */
    }
  }

  return (
    <div className="relative">
      <button
        type="button"
        data-testid="notif-bell"
        onClick={() => setOpen((o) => !o)}
        className="btn-secondary"
        aria-label={`Notifications, ${unread} non lue${unread > 1 ? "s" : ""}`}
      >
        Notifications{unread > 0 && <span className="ml-2 rounded-full bg-red-600 px-2 text-xs text-white">{unread}</span>}
      </button>
      {open && (
        <div className="absolute right-0 mt-2 max-h-80 w-72 overflow-y-auto rounded-xl border border-slate-200 bg-white shadow-lg">
          {items.length === 0 && <p className="p-4 text-sm text-slate-500">Aucune notification.</p>}
          {items.map((n) => (
            <button
              key={n.id}
              type="button"
              onClick={() => markRead(n)}
              className={`block w-full border-b border-slate-100 p-3 text-left text-sm last:border-0 ${n.lue ? "text-slate-500" : "font-medium text-slate-900"}`}
            >
              {n.message}
              <span className="mt-1 block text-xs font-normal text-slate-400">{formatDate(n.createdAt)}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
