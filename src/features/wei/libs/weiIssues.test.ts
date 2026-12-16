import { describe, expect, it } from "vitest";
import { makeWei } from "@/tests/fixtures";
import weiDateIssues from "./weiIssues";

describe("weiDateIssues", () => {
  it("ne signale rien si les dates sont complètes et dans l'ordre", () => {
    expect(weiDateIssues(makeWei())).toEqual([]);
  });

  it("liste les dates manquantes", () => {
    expect(weiDateIssues(makeWei({ weekend_ends_at: "" }))).toEqual(["1 date(s) manquante(s) : fin du week-end."]);
  });

  it("signale deux étapes dans le mauvais ordre", () => {
    expect(weiDateIssues(makeWei({ weekend_ends_at: "2026-09-17 16:00:00.000Z" }))).toEqual([
      "« Fin du week-end » est avant « Début du week-end ».",
    ]);
  });

  // Bug connu : seules les étapes voisines sont comparées
  it.fails("signale un mauvais ordre même si l'étape du milieu n'a pas de date", () => {
    const wei = makeWei({ registration_opens_at: "2026-09-19 08:00:00.000Z", parcours_starts_at: "" });
    expect(weiDateIssues(wei)).toContain("« Début du week-end » est avant « Ouverture des inscriptions ».");
  });
});
