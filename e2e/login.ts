import type { Page } from "@playwright/test";
import { PASSWORD } from "./env.ts";

export async function login(page: Page, username: string) {
  await page.goto("/login");
  await page.getByLabel("Email").fill(`${username}@univ-rennes.fr`);
  await page.getByLabel("Mot de passe", { exact: true }).fill(PASSWORD);
  await page.getByRole("button", { name: "Se connecter" }).click();
}
