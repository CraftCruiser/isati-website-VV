import { screen, waitFor } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";
import pb from "@/shared/lib/pocketbase";
import { makeToken } from "@/tests/auth";
import { makeUser } from "@/tests/fixtures";
import { API, login, openApp, server, setupApp } from "./app";

const REFRESH = `${API}/collections/users/auth-refresh`;

setupApp();

describe("session", () => {
  it("se connecte puis se déconnecte", async () => {
    server.use(
      http.post(`${API}/collections/users/auth-with-password`, () =>
        HttpResponse.json({ token: makeToken(), record: makeUser() }),
      ),
    );
    const { user, currentUrl } = openApp("/login");
    await user.type(screen.getByLabelText("Email"), "prenom.nom@univ-rennes.fr");
    await user.type(screen.getByLabelText("Mot de passe"), "secret");
    await user.click(screen.getByRole("button", { name: "Se connecter" }));

    await user.click(await screen.findByAltText("Photo de profil de corentin"));
    expect(currentUrl()).toBe("/");

    await user.click(await screen.findByRole("button", { name: "Se déconnecter" }));
    expect(await screen.findByRole("link", { name: "Se connecter" })).toBeInTheDocument();
    expect(pb.authStore.token).toBe("");
  });

  it("met à jour l'utilisateur au démarrage", async () => {
    login(makeUser({ username: "ancien" }));
    const token = pb.authStore.token;
    let sentToken: string | null = null;
    server.use(
      http.post(REFRESH, ({ request }) => {
        sentToken = request.headers.get("Authorization");
        return HttpResponse.json({ token, record: makeUser({ username: "nouveau" }) });
      }),
    );
    openApp("/");
    expect(await screen.findByAltText("Photo de profil de nouveau")).toBeInTheDocument();
    expect(sentToken).toBe(token);
  });

  it("déconnecte l'utilisateur si le serveur refuse sa session", async () => {
    login(makeUser());
    server.use(http.post(REFRESH, () => HttpResponse.json({ message: "Invalid token." }, { status: 401 })));
    openApp("/");
    expect(await screen.findByRole("link", { name: "Se connecter" })).toBeInTheDocument();
    await waitFor(() => expect(pb.authStore.token).toBe(""));
  });

  it.fails("garde la session si le serveur est en panne", async () => {
    login(makeUser());
    server.use(http.post(REFRESH, () => HttpResponse.json({}, { status: 503 })));
    openApp("/");
    const isLoggedOut = await waitFor(() => expect(pb.authStore.token).toBe("")).then(() => true, () => false);
    expect(isLoggedOut).toBe(false);
  });
});
