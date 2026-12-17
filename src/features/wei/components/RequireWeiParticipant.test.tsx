import { screen } from "@testing-library/react";
import { Route, Routes } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import pb from "@/shared/lib/pocketbase";
import { listOf, mockApi } from "@/tests/api";
import { makeToken } from "@/tests/auth";
import { makeParticipation, makeUser, makeWei } from "@/tests/fixtures";
import { renderApp } from "@/tests/render";
import RequireWeiParticipant from "./RequireWeiParticipant";

const DURING_PARCOURS = "2026-09-10T12:00:00Z";
const BEFORE_PARCOURS = "2026-09-03T12:00:00Z";

function openChallenges(now: string, ...participations: unknown[]) {
  vi.useFakeTimers({ now: new Date(now), toFake: ["Date"] });
  pb.authStore.save(makeToken(), makeUser());
  mockApi({
    "GET /api/collections/weis/records": listOf(makeWei()),
    "GET /api/collections/participations/records": listOf(...participations),
  });
  renderApp(
    <Routes>
      <Route path="/wei" element={<p>Page du WEI</p>} />
      <Route element={<RequireWeiParticipant />}>
        <Route path="/wei/challenges" element={<p>Liste des défis</p>} />
      </Route>
    </Routes>,
    "/wei/challenges",
  );
}

beforeEach(() => {
  pb.authStore.clear();
});

afterEach(() => {
  vi.useRealTimers();
});

describe("RequireWeiParticipant", () => {
  it("affiche la page à un participant affecté à une équipe", async () => {
    openChallenges(DURING_PARCOURS, makeParticipation());
    expect(await screen.findByText("Liste des défis")).toBeInTheDocument();
  });

  it.each([
    ["avant le début du parcours", BEFORE_PARCOURS, [makeParticipation()]],
    ["sans équipe", DURING_PARCOURS, [makeParticipation({ state: "pending", team: "" })]],
    ["sans inscription", DURING_PARCOURS, []],
  ])("renvoie à la page du WEI %s", async (_cas, now, participations) => {
    openChallenges(now, ...participations);
    expect(await screen.findByText("Page du WEI")).toBeInTheDocument();
  });
});
