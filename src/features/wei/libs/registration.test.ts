import { describe, expect, it } from "vitest";
import { makeUser, makeWei } from "@/tests/fixtures";
import { isWeiEligible, registrationOpen } from "./registration";

describe("isWeiEligible", () => {
  it("n'accepte que les E1 ingénieurs", () => {
    expect(isWeiEligible(makeUser({ school_year: "1", level: "ingenieur" }))).toBe(true);
    expect(isWeiEligible(makeUser({ school_year: "2", level: "ingenieur" }))).toBe(false);
    expect(isWeiEligible(makeUser({ school_year: "1", level: "preparatoire" }))).toBe(false);
  });
});

describe("registrationOpen", () => {
  const opens = Date.parse("2026-09-01T08:00:00.000Z");
  const weekend = Date.parse("2026-09-18T16:00:00.000Z");
  const openAt = (time: number) => registrationOpen(makeWei(), new Date(time));

  it("ouvre exactement à la date prévue", () => {
    expect(openAt(opens - 1)).toBe(false);
    expect(openAt(opens)).toBe(true);
  });

  it("ferme exactement au début du week-end", () => {
    expect(openAt(weekend - 1)).toBe(true);
    expect(openAt(weekend)).toBe(false);
  });

  it("reste fermé sans date d'ouverture", () => {
    expect(registrationOpen(makeWei({ registration_opens_at: "" }), new Date(opens))).toBe(false);
  });
});
