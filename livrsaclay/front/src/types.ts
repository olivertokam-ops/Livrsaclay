// Un seul endroit à adapter si le back utilise d'autres noms de champs.
export type Role = "CLIENT" | "VENDEUR" | "LIVREUR" | "ADMIN";
export type AccountStatus = "EN_ATTENTE" | "ACTIF" | "SUSPENDU";

export interface User {
  id: string;
  nom: string;
  email: string;
  roles: Role[];
  statut: AccountStatus;
  noteMoyenne?: number | null;
}

export interface CampusPoint {
  id: string;
  nom: string;
  latitude: number;
  longitude: number;
}

export type DeliveryStatus = "DISPONIBLE" | "ACCEPTEE" | "RECUPEREE" | "EN_ROUTE" | "LIVREE";

export interface Delivery {
  id: string;
  orderId: string;
  statut: DeliveryStatus;
  frais: number; // gain du livreur, en euros
  depart: CampusPoint; // point de retrait (vendeur)
  arrivee: CampusPoint; // point de livraison (client)
  livreurId?: string | null;
  priseEnChargeAt?: string | null;
  livreeAt?: string | null;
}

export interface AppNotification {
  id: string;
  type: string;
  message: string;
  lue: boolean;
  createdAt: string;
}

export interface AdminProduct {
  id: string;
  nom: string;
  prix: number;
  visible: boolean;
  vendeur: { id: string; nom: string };
  signalements: number;
}

export type DisputeDecision = "REMBOURSER_CLIENT" | "REJETER";

export interface Dispute {
  id: string;
  orderId: string;
  motif: string;
  statut: "OUVERT" | "RESOLU";
  decision?: DisputeDecision | null;
  ouvertPar: { id: string; nom: string };
}

export interface Stats {
  totaux: { utilisateurs: number; commandes: number; livraisons: number; chiffreAffaires: number };
  commandesParJour: { date: string; total: number }[];
  repartitionStatuts: { statut: string; total: number }[];
}
