import { useState } from "react";
import CampusMap from "../../components/CampusMap";
import { Empty, ErrorMessage, Loading } from "../../components/Feedback";
import StatusBadge from "../../components/StatusBadge";
import { patch } from "../../lib/api";
import { ACTION_LABEL, formatEuro, nextStatus } from "../../lib/format";
import { useFetch } from "../../lib/useFetch";
import { useSocketEvent } from "../../lib/useSocketEvent";
import type { CampusPoint, Delivery } from "../../types";

export default function EnCours() {
  const { data, loading, error, reload } = useFetch<Delivery[]>("/deliveries/mine");
  const { data: points } = useFetch<CampusPoint[]>("/campus-points");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  // Si la commande change côté serveur (annulation, litige), on recharge.
  useSocketEvent("order:status", () => reload());

  async function advance(d: Delivery) {
    const next = nextStatus(d.statut);
    if (!next) return;
    setBusyId(d.id);
    setMessage(null);
    try {
      await patch(`/deliveries/${d.id}/status`, { statut: next });
      await reload();
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Mise à jour impossible.");
    } finally {
      setBusyId(null);
    }
  }

  if (loading) return <Loading />;
  const active = (data ?? []).filter((d) => d.statut !== "LIVREE");

  return (
    <>
      <h2 className="text-xl font-semibold">Mes livraisons en cours</h2>
      <ErrorMessage message={error ?? message} />
      {active.length === 0 ? (
        <Empty>Aucune livraison en cours. Rendez-vous dans « Disponibles » pour en accepter une.</Empty>
      ) : (
        active.map((d) => (
          <section key={d.id} data-testid="active-delivery" className="card space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-medium">
                {d.depart.nom} vers {d.arrivee.nom}
              </p>
              <StatusBadge status={d.statut} />
            </div>
            <CampusMap points={points ?? []} depart={d.depart} arrivee={d.arrivee} height="240px" />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm text-slate-500">Gain : {formatEuro(d.frais)}</p>
              {nextStatus(d.statut) && (
                <button
                  type="button"
                  data-testid="next-status"
                  className="btn-primary"
                  disabled={busyId === d.id}
                  onClick={() => advance(d)}
                >
                  {ACTION_LABEL[d.statut]}
                </button>
              )}
            </div>
          </section>
        ))
      )}
    </>
  );
}
