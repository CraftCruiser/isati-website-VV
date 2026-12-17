import { screen } from "@testing-library/react";
import { Route, Routes } from "react-router";
import { beforeEach, describe, expect, it } from "vitest";
import pb from "@/shared/lib/pocketbase";
import { listOf, mockApi } from "@/tests/api";
import { makeToken } from "@/tests/auth";
import {
  makeChallenge,
  makeParticipation,
  makeUser,
  makeValidation,
  makeWei,
} from "@/tests/fixtures";
import { renderApp } from "@/tests/render";
import RequireChallengeSubmittable from "./RequireChallengeSubmittable";

const teamChallenge = makeChallenge({ wei: "wei1", scope: "team" });

function openProofForm({
  challenge = teamChallenge,
  participation = makeParticipation(),
  teamProofs = [] as unknown[],
} = {}) {
  pb.authStore.save(makeToken(), makeUser());
  mockApi({
    "GET /api/collections/challenges/records/defi1": challenge,
    "GET /api/collections/weis/records": listOf(makeWei()),
    "GET /api/collections/participations/records": listOf(participation),
    "GET /api/collections/validations/records": listOf(...teamProofs),
  });
  renderApp(
    <Routes>
      <Route path="/wei/challenge/:challengeId" element={<p>Page du défi</p>} />
      <Route element={<RequireChallengeSubmittable />}>
        <Route
          path="/wei/challenge/:challengeId/validate"
          element={<p>Envoyer une preuve</p>}
        />
      </Route>
    </Routes>,
    "/wei/challenge/defi1/validate",
  );
}

beforeEach(() => {
  pb.authStore.clear();
});

describe("RequireChallengeSubmittable", () => {
  it.each([
    ["si personne n'a encore envoyé de preuve", []],
    ["si la preuve de l'équipe a été refusée", [makeValidation({ status: "refused" })]],
  ])("laisse un étudiant envoyer une preuve %s", async (_cas, teamProofs) => {
    openProofForm({ teamProofs });
    expect(await screen.findByText("Envoyer une preuve")).toBeInTheDocument();
  });

  it.each([
    ["si le défi est terminé", { challenge: makeChallenge({ ...teamChallenge, end_date: "2020-01-01 10:00:00.000Z" }) }],
    ["si le défi vient d'un ancien WEI", { challenge: makeChallenge({ ...teamChallenge, wei: "ancien" }) }],
    ["pour un étudiant sans équipe", { participation: makeParticipation({ state: "pending", team: "" }) }],
    ["pour un chef d'équipe", { participation: makeParticipation({ role: "team_leader" }) }],
    ["si l'équipe a déjà une preuve en attente", { teamProofs: [makeValidation({ status: "pending" })] }],
  ])("bloque l'envoi %s", async (_cas, options) => {
    openProofForm(options);
    expect(await screen.findByText("Page du défi")).toBeInTheDocument();
  });
});
