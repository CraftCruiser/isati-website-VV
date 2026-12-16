import { describe, expect, it } from "vitest";
import { makeValidation } from "@/tests/fixtures";
import { groupByChallenge, reviewFiltersFromParams, reviewFiltersToParams, type ReviewQueueFilters } from "./validation";

describe("filtres de revue dans l'URL", () => {
  it("redonne les mêmes filtres après un aller-retour", () => {
    const filters: ReviewQueueFilters = { status: "refused", teamId: "e1", order: "asc" };
    const url = reviewFiltersToParams(filters).toString();
    expect(reviewFiltersFromParams(new URLSearchParams(url))).toEqual(filters);
  });

  it("remplace les valeurs invalides par celles par défaut", () => {
    expect(reviewFiltersFromParams(new URLSearchParams("status=pirate&order=pirate"))).toEqual({
      status: "pending", teamId: "", order: "desc",
    });
  });
});

describe("groupByChallenge", () => {
  it("regroupe par défi, la première preuve de la liste étant la plus récente", () => {
    const v1 = makeValidation({ id: "v1", challenge: "a" });
    const v2 = makeValidation({ id: "v2", challenge: "b" });
    const v3 = makeValidation({ id: "v3", challenge: "a" });
    expect(groupByChallenge([v1, v2, v3])).toEqual([
      { challengeId: "a", latest: v1, previous: [v3] },
      { challengeId: "b", latest: v2, previous: [] },
    ]);
  });
});
