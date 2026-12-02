import { expect, type Page } from "@playwright/test";

// Comptes créés par le script de seed (Tchio Franck) : à garder identiques.
export const ACCOUNTS = {
  client: { email: process.env.E2E_CLIENT_EMAIL ?? "client@universite-paris-saclay.fr", password: process.env.E2E_PASSWORD ?? "Password123!" },
  livreur: { email: process.env.E2E_LIVREUR_EMAIL ?? "livreur@universite-paris-saclay.fr", password: process.env.E2E_PASSWORD ?? "Password123!" },
};

export async function login(page: Page, account: { email: string; password: string }) {
  await page.goto("/login");
  await page.getByTestId("login-email").fill(account.email);
  await page.getByTestId("login-password").fill(account.password);
  await page.getByTestId("login-submit").click();
  await expect(page).not.toHaveURL(/\/login/);
}
