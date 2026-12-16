import { describe, expect, it } from "vitest";
import { makeChallenge, makeValidation } from "@/tests/fixtures";
import { challengeProgress, expiringChallenges, suggestChallenges } from "./suggestions";

const HOUR = 60 * 60 * 1000;
const now = Date.parse("2026-09-10T12:00:00.000Z");
const inHours = (hours: number) => new Date(now + hours * HOUR).toISOString();
const ids = (challenges: { id: string }[]) => challenges.map((challenge) => challenge.id);
const nothingDone = challengeProgress([]);

describe("challengeProgress", () => {
  it("sépare les défis faits des refusés, sauf si une nouvelle preuve a été envoyée", () => {
    const { done, refused } = challengeProgress([
      makeValidation({ challenge: "renvoye", status: "pending" }),
      makeValidation({ challenge: "renvoye", status: "refused" }),
      makeValidation({ challenge: "accepte", status: "accepted" }),
      makeValidation({ challenge: "refuse", status: "refused" }),
    ]);
    expect([...done]).toEqual(["renvoye", "accepte"]);
    expect([...refused]).toEqual(["refuse"]);
  });
});

describe("expiringChallenges", () => {
  it("garde les défis ouverts, pas encore faits, qui finissent dans les 48 h", () => {
    const challenges = [
      makeChallenge({ id: "48h", end_date: inHours(48) }),
      makeChallenge({ id: "49h", end_date: inHours(49) }),
      makeChallenge({ id: "2h", end_date: inHours(2) }),
      makeChallenge({ id: "fait", end_date: inHours(2) }),
      makeChallenge({ id: "fini", end_date: inHours(-1) }),
    ];
    const progress = challengeProgress([makeValidation({ challenge: "fait" })]);
    expect(ids(expiringChallenges(challenges, progress, now))).toEqual(["2h", "48h"]);
  });
});

describe("suggestChallenges", () => {
  it("propose d'abord les défis urgents, puis ceux qui rapportent le plus", () => {
    const challenges = [
      makeChallenge({ id: "petit", points: 5 }),
      makeChallenge({ id: "gros", points: 50 }),
      makeChallenge({ id: "urgent", points: 1, end_date: inHours(2) }),
    ];
    expect(ids(suggestChallenges(challenges, nothingDone, now))).toEqual(["urgent", "gros", "petit"]);
  });

  it("préfère une catégorie peu explorée à un défi qui rapporte plus", () => {
    const progress = challengeProgress([
      makeValidation({ challenge: "deja-fait", expand: { challenge: makeChallenge({ category: ["sport"] }) } }),
    ]);
    const challenges = [
      makeChallenge({ id: "sport", category: ["sport"], points: 50 }),
      makeChallenge({ id: "photo", category: ["photo"], points: 5 }),
    ];
    expect(ids(suggestChallenges(challenges, progress, now))).toEqual(["photo", "sport"]);
  });

  it("propose 4 défis au maximum", () => {
    const challenges = ["a", "b", "c", "d", "e"].map((id) => makeChallenge({ id }));
    expect(suggestChallenges(challenges, nothingDone, now)).toHaveLength(4);
  });
});
