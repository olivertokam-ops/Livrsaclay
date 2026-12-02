import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import StatusBadge from "./StatusBadge";

describe("StatusBadge", () => {
  it("affiche le libellé français du statut", () => {
    render(<StatusBadge status="EN_ROUTE" />);
    expect(screen.getByTestId("status-badge")).toHaveTextContent("En route");
  });
  it("affiche le statut brut s'il est inconnu", () => {
    render(<StatusBadge status="INCONNU" />);
    expect(screen.getByTestId("status-badge")).toHaveTextContent("INCONNU");
  });
});
