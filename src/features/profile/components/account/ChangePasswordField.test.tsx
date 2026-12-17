import { screen, waitFor } from "@testing-library/react";
import type { ClientResponseError } from "pocketbase";
import { describe, expect, it, vi } from "vitest";
import { apiError } from "@/tests/api";
import { renderApp } from "@/tests/render";
import ChangePasswordField from "./ChangePasswordField";

async function openField(error: ClientResponseError | null = null) {
  const onConfirm = vi.fn();
  const user = renderApp(
    <ChangePasswordField onConfirm={onConfirm} onReset={vi.fn()} isLoading={false} isSuccess={false} error={error} />,
  );
  await user.click(screen.getByRole("button", { name: "Changer" }));

  async function submit(oldPassword: string, password: string, passwordConfirm: string) {
    await user.type(screen.getByLabelText("Mot de passe actuel"), oldPassword);
    await user.type(screen.getByLabelText("Nouveau mot de passe"), password);
    await user.type(screen.getByLabelText("Confirmer le nouveau mot de passe"), passwordConfirm);
    await user.click(screen.getByRole("button", { name: "Confirmer" }));
  }

  return { onConfirm, submit };
}

describe("ChangePasswordField", () => {
  it("envoie l'ancien et le nouveau mot de passe", async () => {
    const { onConfirm, submit } = await openField();
    await submit("ancien", "nouveau", "nouveau");
    await waitFor(() => expect(onConfirm).toHaveBeenCalledOnce());
    expect(onConfirm.mock.calls[0]?.[0]).toEqual({
      oldPassword: "ancien",
      password: "nouveau",
      passwordConfirm: "nouveau",
    });
  });

  it.each([
    ["identique à l'ancien", "ancien", "ancien", "Le nouveau mot de passe doit être différent de l'ancien."],
    ["mal confirmé", "nouveau", "autre", "Les mots de passe ne correspondent pas."],
  ])("refuse un nouveau mot de passe %s", async (_cas, password, confirm, message) => {
    const { onConfirm, submit } = await openField();
    await submit("ancien", password, confirm);
    expect(await screen.findByText(message)).toBeInTheDocument();
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it("affiche l'erreur du serveur si l'ancien mot de passe est faux", async () => {
    await openField(apiError("oldPassword", "validation_invalid_old_password"));
    expect(screen.getByText("Mot de passe actuel incorrect.")).toBeInTheDocument();
  });
});
