import { screen } from "@testing-library/react";
import { Route, Routes } from "react-router";
import { beforeEach, describe, expect, it } from "vitest";
import pb from "@/shared/lib/pocketbase";
import { apiError, mockApi } from "@/tests/api";
import { makeToken } from "@/tests/auth";
import { makeUser } from "@/tests/fixtures";
import { renderApp } from "@/tests/render";
import LoginPage from "./LoginPage";

const LOGIN = "POST /api/collections/users/auth-with-password";

function openLogin(response?: unknown) {
  const send = mockApi({ [LOGIN]: response });
  const user = renderApp(
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/" element={<p>Accueil</p>} />
      <Route path="/onboarding" element={<p>Compléter son profil</p>} />
    </Routes>,
    "/login",
  );
  return { send, user };
}

async function submit(user: ReturnType<typeof renderApp>) {
  await user.type(screen.getByLabelText("Email"), "prenom.nom@univ-rennes.fr");
  await user.type(screen.getByLabelText("Mot de passe"), "secret");
  await user.click(screen.getByRole("button", { name: "Se connecter" }));
}

beforeEach(() => {
  pb.authStore.clear();
});

describe("LoginPage", () => {
  it("demande l'email et le mot de passe sans appeler le serveur", async () => {
    const { send, user } = openLogin();
    await user.click(screen.getByRole("button", { name: "Se connecter" }));
    expect(await screen.findAllByText("Ce champ est requis.")).toHaveLength(2);
    expect(send).not.toHaveBeenCalled();
  });

  it.each([
    ["à l'accueil", makeUser(), "Accueil"],
    ["au profil à compléter s'il n'a pas de niveau", makeUser({ level: undefined }), "Compléter son profil"],
  ])("envoie l'utilisateur connecté %s", async (_cas, record, page) => {
    const { user } = openLogin({ token: makeToken(), record });
    await submit(user);
    expect(await screen.findByText(page)).toBeInTheDocument();
  });

  it("affiche l'erreur du serveur", async () => {
    const { user } = openLogin(apiError("account", "account_deleted"));
    await submit(user);
    expect(await screen.findByText("Ce compte n'existe plus.")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Renvoyer l'email" })).not.toBeInTheDocument();
  });

  it("propose de renvoyer l'email si le compte n'est pas vérifié", async () => {
    const { user } = openLogin(apiError("email", "email_not_verified"));
    await submit(user);
    expect(await screen.findByRole("button", { name: "Renvoyer l'email" })).toBeEnabled();
  });
});
