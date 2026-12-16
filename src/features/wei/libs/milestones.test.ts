import { describe, expect, it } from "vitest";
import { makeWei } from "@/tests/fixtures";
import weiMilestones from "./milestones";

describe("weiMilestones", () => {
  it.each([
    ["entre deux étapes", "2026-09-03T12:00:00Z", 1.5],
    ["sur l'étape dès minuit, heure française", "2026-08-31T22:00:00Z", 1],
    ["sur la dernière étape une fois le WEI fini", "2026-12-01T12:00:00Z", 4],
  ])("place la progression %s", (_cas, now, expected) => {
    expect(weiMilestones(makeWei(), { now: new Date(now) })?.value).toBe(expected);
  });

  it("signale une date manquante", () => {
    const steps = weiMilestones(makeWei({ parcours_starts_at: "" }))?.steps;
    expect(steps?.[1]).toMatchObject({ sublabel: "1 sept. 2026", tone: "default" });
    expect(steps?.[2]).toMatchObject({ sublabel: "à définir", tone: "warning" });
  });
});
