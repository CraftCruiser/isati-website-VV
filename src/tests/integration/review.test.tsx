import { screen } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { beforeEach, describe, expect, it } from "vitest";
import { listOf } from "@/tests/api";
import { makeChallenge, makeRole, makeUser, makeValidation, makeWei } from "@/tests/fixtures";
import { API, login, openApp, server, setupApp } from "./app";

const validation = makeValidation({
  expand: {
    challenge: makeChallenge({ title: "Pyramide humaine", points: 10 }),
    user: makeUser({ id: "user2", username: "victor" }),
  },
});

setupApp();

beforeEach(() => {
  let pending = [validation];
  server.use(
    http.get(`${API}/collections/weis/records`, () => HttpResponse.json(listOf(makeWei()))),
    http.get(`${API}/collections/validations/records`, () => HttpResponse.json(listOf(...pending))),
    http.get(`${API}/collections/validations/records/val1`, () => HttpResponse.json(validation)),
    http.patch(`${API}/collections/validations/records/val1`, () => {
      pending = [];
      return HttpResponse.json(validation);
    }),
  );
  login(makeUser({ expand: { roles: [makeRole([["view", "validations"], ["update", "validations"]])] } }));
});

async function acceptProof() {
  const { user, currentUrl } = openApp("/wei/validation");
  await user.click(await screen.findByRole("link", { name: "Traiter la demande de victor" }));
  await user.click(await screen.findByRole("button", { name: "Valider la preuve" }));
  return currentUrl;
}

describe("revue d'une preuve", () => {
  it("retire la preuve acceptée de la liste sans recharger la page", async () => {
    const currentUrl = await acceptProof();
    expect(await screen.findByText("Aucune demande en attente.")).toBeInTheDocument();
    expect(currentUrl()).toBe("/wei/validation");
  });

  it("affiche le refus du serveur et reste sur la preuve", async () => {
    server.use(
      http.patch(`${API}/collections/validations/records/val1`, () =>
        HttpResponse.json({ message: "", data: { validations: { code: "own_validation", message: "" } } }, { status: 403 }),
      ),
    );
    const currentUrl = await acceptProof();
    expect(await screen.findByText("Vous ne pouvez pas valider votre propre preuve.")).toBeInTheDocument();
    expect(currentUrl()).toBe("/wei/validation/val1");
  });
});
