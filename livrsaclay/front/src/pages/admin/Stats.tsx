import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ErrorMessage, Loading } from "../../components/Feedback";
import { formatEuro } from "../../lib/format";
import { useFetch } from "../../lib/useFetch";
import type { Stats as StatsData } from "../../types";

const BRAND = "#0f766e";

export default function Stats() {
  const { data, loading, error } = useFetch<StatsData>("/admin/stats");
  if (loading) return <Loading />;
  if (!data) return <ErrorMessage message={error ?? "Statistiques indisponibles."} />;

  const cards = [
    { label: "Utilisateurs", value: String(data.totaux.utilisateurs) },
    { label: "Commandes", value: String(data.totaux.commandes) },
    { label: "Livraisons", value: String(data.totaux.livraisons) },
    { label: "Volume d'échanges", value: formatEuro(data.totaux.chiffreAffaires) },
  ];

  return (
    <>
      <h2 className="text-xl font-semibold">Statistiques de la plateforme</h2>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {cards.map((c) => (
          <div key={c.label} className="card" data-testid="stat-card">
            <p className="text-sm text-slate-500">{c.label}</p>
            <p className="text-2xl font-semibold">{c.value}</p>
          </div>
        ))}
      </div>
      <section className="card">
        <h3 className="mb-3 font-medium">Commandes par jour</h3>
        <ResponsiveContainer width="100%" height={240}>
          <LineChart data={data.commandesParJour}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis allowDecimals={false} />
            <Tooltip />
            <Line type="monotone" dataKey="total" name="Commandes" stroke={BRAND} strokeWidth={2} />
          </LineChart>
        </ResponsiveContainer>
      </section>
      <section className="card">
        <h3 className="mb-3 font-medium">Commandes par statut</h3>
        <ResponsiveContainer width="100%" height={240}>
          <BarChart data={data.repartitionStatuts}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="statut" />
            <YAxis allowDecimals={false} />
            <Tooltip />
            <Bar dataKey="total" name="Commandes" fill={BRAND} />
          </BarChart>
        </ResponsiveContainer>
      </section>
    </>
  );
}
