import { screen, waitFor } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { afterEach, describe, expect, it, vi } from "vitest";
import { listOf } from "@/tests/api";
import { makeParticipation, makeRole, makeUser, makeWei } from "@/tests/fixtures";
import { API, login, openApp, server, setupApp } from "./app";

const admin = makeUser({ expand: { roles: [makeRole([["all", "all"]])] } });

setupApp();

afterEach(() => {
  vi.useRealTimers();
});

describe("routage", () => {
  it.each(["/wei/panel", "/wei/validation", "/wei/challenge/new", "/wei/new", "/wei/panel/wei1/teams/new"])(
    "renvoie un étudiant à l'accueil s'il ouvre %s",
    async (url) => {
      login(makeUser());
      const { currentUrl } = openApp(url);
      await waitFor(() => expect(currentUrl()).toBe("/"));
    },
  );

  it.each([
    ["/wei/panel", "Panel WEI"],
    ["/wei/validation", "Validations"],
    ["/wei/challenge/new", "Nouveau défi"],
  ])("ouvre la bonne page à un admin sur %s", async (url, title) => {
    login(admin);
    openApp(url);
    expect(await screen.findByRole("heading", { level: 1, name: title })).toBeInTheDocument();
  });

  it("laisse un participant voir les défis pendant le parcours", async () => {
    vi.useFakeTimers({ now: new Date("2026-09-10T12:00:00Z"), toFake: ["Date"] });
    server.use(
      http.get(`${API}/collections/weis/records`, () => HttpResponse.json(listOf(makeWei()))),
      http.get(`${API}/collections/participations/records`, () => HttpResponse.json(listOf(makeParticipation()))),
    );
    login(makeUser());
    openApp("/wei/challenge");
    expect(await screen.findByRole("heading", { level: 1, name: "Défis" })).toBeInTheDocument();
  });

  it("affiche la page 404 pour une adresse inconnue", async () => {
    openApp("/nimporte/quoi");
    expect(await screen.findByText("Cette page n'est malheureusement pas disponible.")).toBeInTheDocument();
  });
});
