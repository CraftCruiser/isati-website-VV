import { describe, expect, it } from "vitest";
import { makeWei } from "@/tests/fixtures";
import weiPhase from "./phase";

describe("weiPhase", () => {
  it.each([
    ["upcoming", "registration", "2026-09-01T08:00:00.000Z", true],
    ["registration", "parcours", "2026-09-07T08:00:00.000Z", true],
    ["parcours", "weekend", "2026-09-18T16:00:00.000Z", true],
    ["weekend", "ended", "2026-09-20T16:00:00.000Z", true],
    ["ended", "archived", "2026-09-27T16:00:00.000Z", false],
  ])("passe de %s à %s exactement à la date prévue", (before, after, date, isActive) => {
    const limit = Date.parse(date);
    expect(weiPhase(makeWei(), new Date(limit - 1))?.phase).toBe(before);
    expect(weiPhase(makeWei(), new Date(limit))).toMatchObject({ phase: after, isActive });
  });

  it("ignore une étape sans date et annonce la suivante", () => {
    expect(weiPhase(makeWei({ parcours_starts_at: "" }), new Date("2026-09-10T12:00:00Z"))).toEqual({
      phase: "registration",
      next: { label: "Début du week-end", date: new Date("2026-09-18T16:00:00.000Z") },
      isActive: true,
    });
  });

  it("reste à venir si aucune date n'est définie", () => {
    const wei = makeWei({ registration_opens_at: "", parcours_starts_at: "", weekend_starts_at: "", weekend_ends_at: "" });
    expect(weiPhase(wei)).toEqual({ phase: "upcoming", next: null, isActive: false });
  });
});
