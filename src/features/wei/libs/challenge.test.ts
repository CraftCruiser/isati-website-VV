import { describe, expect, it } from "vitest";
import { makeChallenge } from "@/tests/fixtures";
import challengeWindow from "./challenge";

const start = Date.parse("2026-09-10T10:00:00.000Z");
const end = Date.parse("2026-09-12T10:00:00.000Z");
const challenge = makeChallenge({ start_date: "2026-09-10 10:00:00.000Z", end_date: "2026-09-12 10:00:00.000Z" });

describe("challengeWindow", () => {
  it("ouvre le défi exactement à la date de début", () => {
    expect(challengeWindow(challenge, start - 1000)).toMatchObject({ open: false, countdown: "Disponible dans 00:00:01" });
    expect(challengeWindow(challenge, start)).toMatchObject({ open: true, countdown: "Se termine dans 2 j 00:00:00" });
  });

  it("ferme le défi exactement à la date de fin", () => {
    expect(challengeWindow(challenge, end - 1).open).toBe(true);
    expect(challengeWindow(challenge, end)).toMatchObject({ open: false, countdown: "Terminé" });
  });

  it("laisse ouvert un défi sans dates, mais pas un défi non chargé", () => {
    expect(challengeWindow(makeChallenge(), start)).toMatchObject({ open: true, countdown: "-" });
    expect(challengeWindow(undefined, start).open).toBe(false);
  });
});
