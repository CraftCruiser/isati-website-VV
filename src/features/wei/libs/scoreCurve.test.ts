import { describe, expect, it } from "vitest";
import buildScoreCurve from "./scoreCurve";

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;
const from = Date.parse("2026-09-10T00:00:00.000Z");

const scored = (team: string, points: number, offset: number) => ({
  team,
  points_awarded: points,
  reviewed_at: new Date(from + offset).toISOString(),
});

describe("buildScoreCurve", () => {
  it("cumule les points de chaque équipe, même si les validations sont dans le désordre", () => {
    const validations = [scored("a", 5, 2 * HOUR), scored("b", 7, HOUR), scored("a", 10, HOUR / 2)];
    expect(buildScoreCurve(validations, ["a", "b"], { from, to: from + 2 * HOUR }).points).toEqual([
      { t: from, a: 0, b: 0 },
      { t: from + HOUR, a: 10, b: 7 },
      { t: from + 2 * HOUR, a: 15, b: 7 },
    ]);
  });

  it("ignore les autres équipes et les points gagnés après la période", () => {
    const validations = [scored("autre", 10, 0), scored("a", 10, HOUR + 1)];
    const { points } = buildScoreCurve(validations, ["a"], { from, to: from + HOUR });
    expect(points.at(-1)).toEqual({ t: from + HOUR, a: 0 });
  });

  it("découpe par heure jusqu'à 3 jours, puis par jour", () => {
    expect(buildScoreCurve([], ["a"], { from, to: from + 3 * DAY }).granularity).toBe("hour");
    expect(buildScoreCurve([], ["a"], { from, to: from + 3 * DAY + 1 }).granularity).toBe("day");
  });

  it("renvoie un seul point à 0 si la période est vide", () => {
    expect(buildScoreCurve([scored("a", 10, -DAY)], ["a"], { from, to: from }).points).toEqual([{ t: from, a: 0 }]);
  });
});
