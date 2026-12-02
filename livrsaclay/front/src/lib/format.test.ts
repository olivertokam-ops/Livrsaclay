import { describe, expect, it } from "vitest";
import { computeEarnings, nextStatus } from "./format";
import type { Delivery } from "../types";

const point = { id: "p", nom: "Gare", latitude: 48.7, longitude: 2.1 };
const make = (statut: Delivery["statut"], frais: number): Delivery => ({
  id: crypto.randomUUID(),
  orderId: "o",
  statut,
  frais,
  depart: point,
  arrivee: point,
});

describe("nextStatus", () => {
  it("fait avancer la livraison dans l'ordre", () => {
    expect(nextStatus("ACCEPTEE")).toBe("RECUPEREE");
    expect(nextStatus("RECUPEREE")).toBe("EN_ROUTE");
    expect(nextStatus("EN_ROUTE")).toBe("LIVREE");
  });
  it("ne propose rien après la livraison ou avant l'acceptation", () => {
    expect(nextStatus("LIVREE")).toBeNull();
    expect(nextStatus("DISPONIBLE")).toBeNull();
  });
});

describe("computeEarnings", () => {
  it("ne compte que les livraisons terminées", () => {
    const res = computeEarnings([make("LIVREE", 2), make("LIVREE", 4), make("EN_ROUTE", 10)]);
    expect(res).toEqual({ count: 2, total: 6, average: 3 });
  });
  it("renvoie zéro sans livraison", () => {
    expect(computeEarnings([])).toEqual({ count: 0, total: 0, average: 0 });
  });
});
