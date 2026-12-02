import { useState } from "react";
import { Empty, ErrorMessage, Loading } from "../../components/Feedback";
import { patch } from "../../lib/api";
import { formatEuro } from "../../lib/format";
import { useFetch } from "../../lib/useFetch";
import type { AdminProduct } from "../../types";

export default function Produits() {
  const { data, setData, loading, error } = useFetch<AdminProduct[]>("/admin/products");
  const [message, setMessage] = useState<string | null>(null);

  async function toggle(p: AdminProduct) {
    setMessage(null);
    try {
      await patch(`/admin/products/${p.id}`, { visible: !p.visible });
      setData((prev) => (prev ? prev.map((x) => (x.id === p.id ? { ...x, visible: !p.visible } : x)) : prev));
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Action impossible.");
    }
  }

  if (loading) return <Loading />;
  // Les produits les plus signalés en premier.
  const products = [...(data ?? [])].sort((a, b) => b.signalements - a.signalements);

  return (
    <>
      <h2 className="text-xl font-semibold">Modération des produits</h2>
      <ErrorMessage message={error ?? message} />
      {products.length === 0 ? (
        <Empty>Aucun produit à modérer.</Empty>
      ) : (
        <ul className="space-y-3">
          {products.map((p) => (
            <li key={p.id} className="card flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-medium">{p.nom} <span className="font-normal text-slate-500">({formatEuro(p.prix)})</span></p>
                <p className="text-sm text-slate-500">
                  Vendeur : {p.vendeur.nom} - {p.signalements} signalement{p.signalements > 1 ? "s" : ""}
                </p>
              </div>
              <button type="button" className={p.visible ? "btn-danger" : "btn-secondary"} onClick={() => toggle(p)}>
                {p.visible ? "Masquer le produit" : "Afficher le produit"}
              </button>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
