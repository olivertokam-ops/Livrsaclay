import { expect, test } from "@playwright/test";
import { ACCOUNTS, login } from "./helpers";

// Parcours 1 : un client commande un produit et paie avec son portefeuille.
// Les data-testid de l'espace client sont à convenir avec Jean Philippe.
test("le client commande et paie avec son portefeuille", async ({ page }) => {
  await login(page, ACCOUNTS.client);

  await page.getByTestId("product-card").first().click();
  await page.getByTestId("add-to-cart").click();
  await page.getByTestId("cart-link").click();
  await page.getByTestId("checkout").click();
  await page.getByTestId("pay-wallet").click();

  await expect(page.getByTestId("order-status")).toContainText(/en attente/i);
});
