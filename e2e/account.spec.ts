import { expect, test } from "@playwright/test";
import { MAIL_URL, PASSWORD } from "./env.ts";
import { login } from "./login.ts";

test("un étudiant s'inscrit, vérifie son email et complète son profil", async ({ page, request }) => {
  await page.goto("/register");
  await page.getByLabel("Nom d'utilisateur").fill("nouveau");
  await page.getByLabel("Email").fill("nouveau@univ-rennes.fr");
  await page.getByLabel("Mot de passe", { exact: true }).fill(PASSWORD);
  await page.getByLabel("Confirmer le mot de passe").fill(PASSWORD);
  await page.getByRole("button", { name: "S'inscrire" }).click();
  await expect(page).toHaveURL("/login");

  let link = "";
  await expect(async () => {
    const mail = await request.get(`${MAIL_URL}/view/latest.txt?query=to:nouveau@univ-rennes.fr`);
    link = (await mail.text()).match(/http\S+confirm-verification\/[\w.-]+/)![0];
  }).toPass({ timeout: 10_000 });
  await page.goto(link);
  await expect(page.getByText("Successfully verified nouveau@univ-rennes.fr")).toBeVisible();

  await login(page, "nouveau");
  await expect(page).toHaveURL("/onboarding");
  for (const choice of ["Cycle ingénieur", "Première année", "Informatique"]) {
    await page.getByRole("button", { name: "---" }).first().click();
    await page.getByRole("option", { name: choice }).click();
  }
  await page.getByRole("button", { name: "Finaliser" }).click();
  await expect(page).toHaveURL("/");
  await expect(page.getByAltText("Photo de profil de nouveau")).toBeVisible();
});

test("la connexion est refusée si l'email n'est pas vérifié", async ({ page }) => {
  await login(page, "nonverifie");
  await expect(page.getByText("Veuillez vérifier").first()).toBeVisible();
  await expect(page).toHaveURL("/login");
});
