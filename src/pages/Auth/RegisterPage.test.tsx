import { screen, waitFor } from "@testing-library/react";
import { Route, Routes } from "react-router";
import { beforeEach, describe, expect, it } from "vitest";
import pb from "@/shared/lib/pocketbase";
import { apiError, listOf, mockApi } from "@/tests/api";
import { renderApp } from "@/tests/render";
import RegisterPage from "./RegisterPage";

const SEARCH = "GET /api/collections/users/records";
const REGISTER = "POST /api/isati/register";
const VERIFY = "POST /api/collections/users/request-verification";

const validFields = {
  username: "corentin",
  email: "prenom.nom@univ-rennes.fr",
  password: "secret",
  passwordConfirm: "secret",
};

function openRegister(routes: Record<string, unknown> = {}) {
  const send = mockApi({ [SEARCH]: listOf(), [VERIFY]: true, ...routes });
  const user = renderApp(
    <Routes>
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/login" element={<p>Page de connexion</p>} />
    </Routes>,
    "/register",
  );
  return { send, user };
}

async function submit(user: ReturnType<typeof renderApp>, fields = validFields) {
  await user.type(screen.getByLabelText("Nom d'utilisateur"), fields.username);
  await user.type(screen.getByLabelText("Email"), fields.email);
  await user.type(screen.getByLabelText("Mot de passe"), fields.password);
  await user.type(screen.getByLabelText("Confirmer le mot de passe"), fields.passwordConfirm);
  const button = screen.getByRole("button", { name: "S'inscrire" });
  await waitFor(() => expect(button).toBeEnabled());
  await user.click(button);
}

beforeEach(() => {
  pb.authStore.clear();
  window.localStorage.clear();
});

describe("RegisterPage", () => {
  it("crée le compte puis renvoie à la connexion", async () => {
    const { send, user } = openRegister({ [REGISTER]: { id: "user1" } });
    await submit(user);
    expect(await screen.findByText("Page de connexion")).toBeInTheDocument();
    expect(send).toHaveBeenCalledWith(
      "/api/isati/register",
      expect.objectContaining({ method: "POST", body: validFields }),
    );
  });

  it.each([
    ["un email non universitaire", { email: "pirate@gmail.com" }, "Utilisez votre adresse universitaire."],
    ["deux mots de passe différents", { passwordConfirm: "autre" }, "Les mots de passe ne correspondent pas."],
  ])("refuse %s sans créer le compte", async (_cas, fields, message) => {
    const { send, user } = openRegister();
    await submit(user, { ...validFields, ...fields });
    expect(await screen.findByText(message)).toBeInTheDocument();
    expect(send).not.toHaveBeenCalledWith("/api/isati/register", expect.anything());
  });

  it("bloque l'inscription si le pseudo est déjà pris", async () => {
    const { user } = openRegister({ [SEARCH]: listOf({ id: "autre" }) });
    await user.type(screen.getByLabelText("Nom d'utilisateur"), "victor");
    expect(await screen.findByText("Déjà utilisé")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "S'inscrire" })).toBeDisabled();
  });

  it("affiche l'erreur du serveur si l'email est déjà pris", async () => {
    const { user } = openRegister({ [REGISTER]: apiError("email", "validation_not_unique") });
    await submit(user);
    expect((await screen.findAllByText("Cette adresse email est déjà utilisée."))[0]).toBeInTheDocument();
  });
});
