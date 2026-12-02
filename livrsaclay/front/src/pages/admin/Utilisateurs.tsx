import { useState } from "react";
import { Empty, ErrorMessage, Loading } from "../../components/Feedback";
import StatusBadge from "../../components/StatusBadge";
import { patch } from "../../lib/api";
import { useFetch } from "../../lib/useFetch";
import type { AccountStatus, User } from "../../types";

export default function Utilisateurs() {
  const { data, setData, loading, error } = useFetch<User[]>("/admin/users");
  const [search, setSearch] = useState("");
  const [message, setMessage] = useState<string | null>(null);

  async function setStatut(u: User, statut: AccountStatus) {
    if (statut === "SUSPENDU" && !window.confirm(`Suspendre le compte de ${u.nom} ?`)) return;
    setMessage(null);
    try {
      await patch(`/admin/users/${u.id}`, { statut });
      setData((prev) => (prev ? prev.map((x) => (x.id === u.id ? { ...x, statut } : x)) : prev));
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Action impossible.");
    }
  }

  if (loading) return <Loading />;
  const q = search.trim().toLowerCase();
  const users = (data ?? []).filter((u) => !q || u.nom.toLowerCase().includes(q) || u.email.toLowerCase().includes(q));

  return (
    <>
      <h2 className="text-xl font-semibold">Utilisateurs</h2>
      <ErrorMessage message={error ?? message} />
      <input
        className="input"
        placeholder="Rechercher par nom ou e-mail"
        aria-label="Rechercher un utilisateur"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />
      {users.length === 0 ? (
        <Empty>Aucun utilisateur ne correspond à cette recherche.</Empty>
      ) : (
        <div className="card overflow-x-auto p-0">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 text-slate-500">
              <tr>
                <th className="px-4 py-2 font-medium">Nom</th>
                <th className="px-4 py-2 font-medium">Rôles</th>
                <th className="px-4 py-2 font-medium">Statut</th>
                <th className="px-4 py-2 font-medium">Action</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="border-b border-slate-100 last:border-0">
                  <td className="px-4 py-2">
                    {u.nom}
                    <span className="block text-xs text-slate-400">{u.email}</span>
                  </td>
                  <td className="px-4 py-2">{u.roles.join(", ").toLowerCase()}</td>
                  <td className="px-4 py-2"><StatusBadge status={u.statut} /></td>
                  <td className="px-4 py-2">
                    {u.statut === "EN_ATTENTE" && <button type="button" className="btn-primary" onClick={() => setStatut(u, "ACTIF")}>Valider</button>}
                    {u.statut === "ACTIF" && <button type="button" className="btn-danger" onClick={() => setStatut(u, "SUSPENDU")}>Suspendre</button>}
                    {u.statut === "SUSPENDU" && <button type="button" className="btn-secondary" onClick={() => setStatut(u, "ACTIF")}>Réactiver</button>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
