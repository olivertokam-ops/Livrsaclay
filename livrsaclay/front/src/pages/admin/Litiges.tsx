import { useState } from "react";
import { Empty, ErrorMessage, Loading } from "../../components/Feedback";
import StatusBadge from "../../components/StatusBadge";
import { patch } from "../../lib/api";
import { useFetch } from "../../lib/useFetch";
import type { Dispute, DisputeDecision } from "../../types";

const DECISIONS: Record<DisputeDecision, string> = {
  REMBOURSER_CLIENT: "Rembourser le client",
  REJETER: "Rejeter le litige",
};

function DisputeCard({ dispute, onResolved }: { dispute: Dispute; onResolved: (d: Dispute) => void }) {
  const [decision, setDecision] = useState<DisputeDecision>("REMBOURSER_CLIENT");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function submit() {
    setBusy(true);
    setMessage(null);
    try {
      await patch(`/admin/disputes/${dispute.id}`, { decision });
      onResolved({ ...dispute, statut: "RESOLU", decision });
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Décision impossible.");
      setBusy(false);
    }
  }

  return (
    <li data-testid="dispute-card" className="card space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-medium">Commande {dispute.orderId}</p>
        <StatusBadge status={dispute.statut} />
      </div>
      <p className="text-sm text-slate-600">Ouvert par {dispute.ouvertPar.nom} : {dispute.motif}</p>
      {dispute.statut === "OUVERT" ? (
        <div className="flex flex-wrap items-center gap-2">
          <select className="input w-auto" aria-label="Décision" value={decision} onChange={(e) => setDecision(e.target.value as DisputeDecision)}>
            {Object.entries(DECISIONS).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
          <button type="button" className="btn-primary" disabled={busy} onClick={submit}>Enregistrer la décision</button>
        </div>
      ) : (
        dispute.decision && <p className="text-sm text-slate-500">Décision : {DECISIONS[dispute.decision]}</p>
      )}
      <ErrorMessage message={message} />
    </li>
  );
}

export default function Litiges() {
  const { data, setData, loading, error } = useFetch<Dispute[]>("/admin/disputes");
  if (loading) return <Loading />;

  // Les litiges ouverts en premier.
  const disputes = [...(data ?? [])].sort((a, b) => Number(b.statut === "OUVERT") - Number(a.statut === "OUVERT"));

  return (
    <>
      <h2 className="text-xl font-semibold">Litiges</h2>
      <ErrorMessage message={error} />
      {disputes.length === 0 ? (
        <Empty>Aucun litige. Tout se passe bien.</Empty>
      ) : (
        <ul className="space-y-3">
          {disputes.map((d) => (
            <DisputeCard
              key={d.id}
              dispute={d}
              onResolved={(updated) => setData((prev) => (prev ? prev.map((x) => (x.id === updated.id ? updated : x)) : prev))}
            />
          ))}
        </ul>
      )}
    </>
  );
}
