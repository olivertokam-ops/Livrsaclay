const LABELS: Record<string, { label: string; style: string }> = {
  DISPONIBLE: { label: "Disponible", style: "bg-sky-100 text-sky-800" },
  EN_ATTENTE: { label: "En attente", style: "bg-slate-100 text-slate-700" },
  ACCEPTEE: { label: "Acceptée", style: "bg-indigo-100 text-indigo-800" },
  PRETE: { label: "Prête", style: "bg-violet-100 text-violet-800" },
  RECUPEREE: { label: "Récupérée", style: "bg-amber-100 text-amber-800" },
  EN_ROUTE: { label: "En route", style: "bg-orange-100 text-orange-800" },
  EN_LIVRAISON: { label: "En livraison", style: "bg-orange-100 text-orange-800" },
  LIVREE: { label: "Livrée", style: "bg-emerald-100 text-emerald-800" },
  ANNULEE: { label: "Annulée", style: "bg-red-100 text-red-800" },
  EN_LITIGE: { label: "En litige", style: "bg-red-100 text-red-800" },
  ACTIF: { label: "Actif", style: "bg-emerald-100 text-emerald-800" },
  SUSPENDU: { label: "Suspendu", style: "bg-red-100 text-red-800" },
  OUVERT: { label: "Ouvert", style: "bg-red-100 text-red-800" },
  RESOLU: { label: "Résolu", style: "bg-emerald-100 text-emerald-800" },
};

export default function StatusBadge({ status }: { status: string }) {
  const entry = LABELS[status] ?? { label: status, style: "bg-slate-100 text-slate-700" };
  return (
    <span data-testid="status-badge" className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${entry.style}`}>
      {entry.label}
    </span>
  );
}
