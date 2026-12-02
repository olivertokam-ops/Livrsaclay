import { useState } from "react";
import { useNavigate } from "react-router-dom";
import CampusMap from "../../components/CampusMap";
import { Empty, ErrorMessage, Loading } from "../../components/Feedback";
import { ApiError, post } from "../../lib/api";
import { formatEuro } from "../../lib/format";
import { useFetch } from "../../lib/useFetch";
import { useSocketEvent } from "../../lib/useSocketEvent";
import type { CampusPoint, Delivery } from "../../types";

export default function Disponibles() {
  const navigate = useNavigate();
  const { data, setData, loading, error, reload } = useFetch<Delivery[]>("/deliveries?statut=DISPONIBLE");
  const { data: points } = useFetch<CampusPoint[]>("/campus-points");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  // Une nouvelle livraison apparaît, une livraison prise par un autre disparaît.
  useSocketEvent<{ delivery: Delivery }>("delivery:available", ({ delivery }) =>
    setData((prev) => (prev?.some((d) => d.id === delivery.id) ? prev : [delivery, ...(prev ?? [])])),
  );
  useSocketEvent<{ deliveryId: string }>("delivery:taken", ({ deliveryId }) =>
    setData((prev) => (prev ? prev.filter((d) => d.id !== deliveryId) : prev)),
  );

  async function accept(id: string) {
    setBusyId(id);
    setMessage(null);
    try {
      await post(`/deliveries/${id}/accept`);
      navigate("/livreur/en-cours");
    } catch (e) {
      if (e instanceof ApiError && e.status === 409) {
        setMessage("Trop tard : un autre livreur a déjà pris cette livraison.");
        reload();
      } else {
        setMessage(e instanceof Error ? e.message : "Impossible d'accepter la livraison.");
      }
      setBusyId(null);
    }
  }

  if (loading) return <Loading />;
  const deliveries = data ?? [];
  const selected = deliveries.find((d) => d.id === selectedId) ?? deliveries[0];

  return (
    <>
      <h2 className="text-xl font-semibold">Livraisons disponibles</h2>
      <ErrorMessage message={error ?? message} />
      <CampusMap points={points ?? []} depart={selected?.depart} arrivee={selected?.arrivee} />
      {deliveries.length === 0 ? (
        <Empty>Aucune livraison pour le moment. Cette liste se met à jour toute seule.</Empty>
      ) : (
        <ul className="space-y-3">
          {deliveries.map((d) => (
            <li
              key={d.id}
              data-testid="delivery-card"
              className={`card flex flex-wrap items-center justify-between gap-3 ${d.id === selected?.id ? "ring-2 ring-brand" : ""}`}
            >
              <button type="button" className="text-left" onClick={() => setSelectedId(d.id)}>
                <p className="font-medium">
                  {d.depart.nom} vers {d.arrivee.nom}
                </p>
                <p className="text-sm text-slate-500">Gain : {formatEuro(d.frais)}</p>
              </button>
              <button
                type="button"
                data-testid="accept-delivery"
                className="btn-primary"
                disabled={busyId !== null}
                onClick={() => accept(d.id)}
              >
                Accepter la livraison
              </button>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
