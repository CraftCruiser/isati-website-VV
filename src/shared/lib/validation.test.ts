import { describe, expect, it, vi } from "vitest";
import { isAllowedEmail, safeHref } from "./validation";

describe("isAllowedEmail", () => {
  it("accepte les adresses de l'université", () => {
    expect(isAllowedEmail("prenom.nom@univ-rennes.fr")).toBe(true);
    expect(isAllowedEmail("prenom.nom@etudiant.univ-rennes.fr")).toBe(true);
  });

  it("refuse un autre domaine, même s'il contient celui de l'université", () => {
    expect(isAllowedEmail("pirate@gmail.com")).toBe(false);
    expect(isAllowedEmail("pirate@univ-rennes.fr.evil.com")).toBe(false);
  });

  // Bug connu : le back ignore la casse du domaine, pas le front
  it.fails("accepte un domaine écrit avec des majuscules", () => {
    expect(isAllowedEmail("prenom.nom@Univ-Rennes.fr")).toBe(true);
  });

  it("accepte proton.me seulement si VITE_ALLOW_TEST_EMAILS vaut true", () => {
    expect(isAllowedEmail("test@proton.me")).toBe(false);
    vi.stubEnv("VITE_ALLOW_TEST_EMAILS", "true");
    expect(isAllowedEmail("test@proton.me")).toBe(true);
  });
});

describe("safeHref", () => {
  it("garde un lien https en enlevant les espaces", () => {
    expect(safeHref("  https://isati.org ")).toBe("https://isati.org");
  });

  it.each([
    "javascript:alert('https://isati.org')",
    "data:text/html,<script>alert(1)</script>",
  ])("rejette le lien dangereux %s", (url) => {
    expect(safeHref(url)).toBeUndefined();
  });
});
