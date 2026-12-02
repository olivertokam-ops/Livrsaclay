import type { Delivery, DeliveryStatus } from "../types";

export const formatEuro = (n: number) =>
  new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(n);

export const formatDate = (iso?: string | null) =>
  iso ? new Date(iso).toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short" }) : "—";

// Étapes que le livreur fait avancer, dans l'ordre.
const NEXT: Record<DeliveryStatus, DeliveryStatus | null> = {
  DISPONIBLE: null,
  ACCEPTEE: "RECUPEREE",
  RECUPEREE: "EN_ROUTE",
  EN_ROUTE: "LIVREE",
  LIVREE: null,
};

export const nextStatus = (s: DeliveryStatus) => NEXT[s];

export const ACTION_LABEL: Partial<Record<DeliveryStatus, string>> = {
  ACCEPTEE: "Marquer comme récupérée",
  RECUPEREE: "Je suis en route",
  EN_ROUTE: "Marquer comme livrée",
};

export function computeEarnings(deliveries: Delivery[]) {
  const done = deliveries.filter((d) => d.statut === "LIVREE");
  const total = done.reduce((sum, d) => sum + d.frais, 0);
  return { count: done.length, total, average: done.length ? total / done.length : 0 };
}
