import { screen, waitFor } from "@testing-library/react";
import type { ClientResponseError } from "pocketbase";
import { describe, expect, it, vi } from "vitest";
import { apiError, listOf, mockApi } from "@/tests/api";
import { renderApp } from "@/tests/render";
import ChangeUsernameField from "./ChangeUsernameField";

async function openField(sameUsername: unknown[] = [], error: ClientResponseError | null = null) {
  const send = mockApi({ "GET /api/collections/users/records": listOf(...sameUsername) });
  const onConfirm = vi.fn();
  const user = renderApp(
    <ChangeUsernameField username="corentin" onConfirm={onConfirm} isLoading={false} error={error} />,
  );
  await user.click(screen.getByRole("button", { name: "Changer" }));
  return { send, onConfirm, user };
}

describe("ChangeUsernameField", () => {
  it("vérifie le pseudo une seule fois après la saisie, puis l'envoie", async () => {
    const { send, onConfirm, user } = await openField();
    await user.type(screen.getByLabelText("Nom d'utilisateur"), "nouveau");
    expect(await screen.findByText("Disponible")).toBeInTheDocument();
    expect(send).toHaveBeenCalledOnce();

    await user.click(screen.getByRole("button", { name: "Confirmer" }));
    await waitFor(() => expect(onConfirm).toHaveBeenCalledWith("nouveau"));
  });

  it("signale un pseudo déjà pris", async () => {
    const { user } = await openField([{ id: "autre" }]);
    await user.type(screen.getByLabelText("Nom d'utilisateur"), "victor");
    expect(await screen.findByText("Déjà utilisé")).toBeInTheDocument();
  });

  it("affiche le nombre de jours à attendre renvoyé par le serveur", async () => {
    const message = "Vous pourrez changer votre pseudo dans 5 jour(s).";
    await openField([], apiError("username", "username_cooldown_active", message));
    expect(screen.getByText(message)).toBeInTheDocument();
  });
});
