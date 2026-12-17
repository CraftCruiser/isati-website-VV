import { screen, waitFor } from "@testing-library/react";
import type { ClientResponseError } from "pocketbase";
import { describe, expect, it, vi } from "vitest";
import { apiError } from "@/tests/api";
import { renderApp } from "@/tests/render";
import DeleteAccountField from "./DeleteAccountField";

async function openField(error: ClientResponseError | null = null) {
  const onConfirm = vi.fn();
  const user = renderApp(<DeleteAccountField onConfirm={onConfirm} isLoading={false} error={error} />);
  await user.click(screen.getByRole("button", { name: "Supprimer mon compte" }));
  return { onConfirm, user };
}

describe("DeleteAccountField", () => {
  it("ne supprime le compte qu'avec le mot de passe", async () => {
    const { onConfirm, user } = await openField();
    await user.click(screen.getByRole("button", { name: "Confirmer" }));
    expect(await screen.findByText("Ce champ est requis.")).toBeInTheDocument();
    expect(onConfirm).not.toHaveBeenCalled();

    await user.type(screen.getByLabelText(/Confirmez votre mot de passe/), "secret");
    await user.click(screen.getByRole("button", { name: "Confirmer" }));
    await waitFor(() => expect(onConfirm).toHaveBeenCalledWith("secret"));
  });

  it("affiche l'erreur du serveur si le mot de passe est faux", async () => {
    await openField(apiError("password", "invalid_password"));
    expect(screen.getByText("Mot de passe incorrect.")).toBeInTheDocument();
  });
});
