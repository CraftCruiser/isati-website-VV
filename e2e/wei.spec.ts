import { expect, test } from "@playwright/test";
import { login } from "./login.ts";

test("une preuve acceptée donne des points à l'équipe", async ({ page }, { project }) => {
  const student = `etudiant-${project.name}`;
  const team = page.getByRole("link", { name: `Voir l'équipe Équipe ${project.name}` });

  await login(page, student);
  await expect(page.getByAltText(`Photo de profil de ${student}`)).toBeVisible();
  await page.goto("/wei/challenge");
  await page.getByRole("link", { name: "Voir le défi Pyramide humaine" }).click();
  await page.getByRole("link", { name: "Demander une validation" }).click();
  await page.locator("input[type=file]").first().setInputFiles("images/logo.png");
  await page.getByRole("button", { name: "Envoyer la preuve" }).click();
  await expect(page.getByText("Demande en attente de validation")).toBeVisible();

  await page.goto("/wei/team");
  await expect(team).toContainText("0point");

  await page.evaluate(() => localStorage.clear());
  await login(page, "validateur");
  await expect(page.getByAltText("Photo de profil de validateur")).toBeVisible();
  await page.goto("/wei/validation");
  await page.getByRole("link", { name: `Traiter la demande de ${student}` }).click();
  await page.getByRole("button", { name: "Valider la preuve" }).click();
  await expect(page.getByText("Aucune demande en attente.")).toBeVisible();

  await page.evaluate(() => localStorage.clear());
  await login(page, student);
  await expect(page.getByAltText(`Photo de profil de ${student}`)).toBeVisible();
  await page.goto("/wei/team");
  await expect(team).toContainText("10points");
});
