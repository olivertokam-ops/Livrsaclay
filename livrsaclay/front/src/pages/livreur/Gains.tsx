import { Empty, ErrorMessage, Loading } from "../../components/Feedback";
import { computeEarnings, formatDate, formatEuro } from "../../lib/format";
import { useFetch } from "../../lib/useFetch";
import type { Delivery } from "../../types";

export default function Gains() {
  const { data, loading, error } = useFetch<Delivery[]>("/deliveries/mine");
  if (loading) return <Loading />;

  const done = (data ?? [])
    .filter((d) => d.statut === "LIVREE")
    .sort((a, b) => (b.livreeAt ?? "").localeCompare(a.livreeAt ?? ""));
  const { count, total, average } = computeEarnings(data ?? []);

  return (
    <>
      <h2 className="text-xl font-semibold">Mes gains</h2>
      <ErrorMessage message={error} />
      <div className="grid grid-cols-3 gap-3">
        <div className="card">
          <p className="text-sm text-slate-500">Total gagné</p>
          <p data-testid="gains-total" className="text-2xl font-semibold">{formatEuro(total)}</p>
        </div>
        <div className="card">
          <p className="text-sm text-slate-500">Livraisons</p>
          <p className="text-2xl font-semibold">{count}</p>
        </div>
        <div className="card">
          <p className="text-sm text-slate-500">Moyenne</p>
          <p className="text-2xl font-semibold">{formatEuro(average)}</p>
        </div>
      </div>
      {done.length === 0 ? (
        <Empty>Aucune livraison terminée pour l'instant.</Empty>
      ) : (
        <ul className="card divide-y divide-slate-100 p-0">
          {done.map((d) => (
            <li key={d.id} className="flex items-center justify-between gap-3 px-4 py-3 text-sm">
              <span>
                {d.depart.nom} vers {d.arrivee.nom}
                <span className="block text-xs text-slate-400">{formatDate(d.livreeAt)}</span>
              </span>
              <span className="font-medium">{formatEuro(d.frais)}</span>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
