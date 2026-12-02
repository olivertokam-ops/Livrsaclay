import { expect, test } from "@playwright/test";
import { ACCOUNTS, login } from "./helpers";

// Parcours 2 : un livreur accepte une livraison disponible puis la mène jusqu'au bout.
// Le seed doit fournir au moins une livraison DISPONIBLE.
test("le livreur accepte et termine une livraison", async ({ page }) => {
  await login(page, ACCOUNTS.livreur);
  await expect(page).toHaveURL(/\/livreur/);

  await page.getByTestId("delivery-card").first().waitFor();
  await page.getByTestId("accept-delivery").first().click();
  await expect(page).toHaveURL(/\/livreur\/en-cours/);

  const delivery = page.getByTestId("active-delivery").first();
  await delivery.getByTestId("next-status").click(); // récupérée
  await expect(delivery.getByTestId("status-badge")).toHaveText("Récupérée");
  await delivery.getByTestId("next-status").click(); // en route
  await expect(delivery.getByTestId("status-badge")).toHaveText("En route");
  await delivery.getByTestId("next-status").click(); // livrée

  await page.getByRole("link", { name: "Mes gains" }).click();
  await expect(page.getByTestId("gains-total")).not.toHaveText(/^0[,.]00/);
});
