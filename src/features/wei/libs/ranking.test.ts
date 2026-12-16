import { describe, expect, it } from "vitest";
import { makeFaction, makeTeamScore } from "@/tests/fixtures";
import { buildFactionScores, formatRank, rankOf } from "./ranking";

describe("classement", () => {
  it("affiche le rang, ou un tiret si on n'est pas classé", () => {
    expect(formatRank(1, 12)).toBe("1er / 12");
    expect(formatRank(2, 12)).toBe("2e / 12");
    expect(formatRank(0, 12)).toBe("-");
  });

  it("trouve le rang en partant de 1, ou 0 si l'id est absent", () => {
    const sorted = [{ id: "a" }, { id: "b" }];
    expect(rankOf(sorted, "b")).toBe(2);
    expect(rankOf(sorted, "inconnu")).toBe(0);
  });

  it("additionne les scores des équipes par faction et trie", () => {
    const factions = [makeFaction({ id: "rouge" }), makeFaction({ id: "bleu" })];
    const teams = [
      makeTeamScore({ faction: "rouge", score: 10 }),
      makeTeamScore({ faction: "bleu", score: 30 }),
      makeTeamScore({ faction: "rouge", score: 15 }),
      makeTeamScore({ faction: "", score: 100 }),
    ];
    expect(buildFactionScores(teams, factions)).toMatchObject([
      { id: "bleu", score: 30, teamsCount: 1 },
      { id: "rouge", score: 25, teamsCount: 2 },
    ]);
  });
});
