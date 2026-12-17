import { fireEvent, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import pb from "@/shared/lib/pocketbase";
import type { ChallengeWithRelations } from "@/shared/types/sharedTypes";
import { mockApi } from "@/tests/api";
import { makeToken } from "@/tests/auth";
import { makeChallenge, makeParticipation, makeUser, makeValidation } from "@/tests/fixtures";
import { renderApp } from "@/tests/render";
import ValidationForm from "./ValidationForm";

vi.mock("browser-image-compression", () => ({ default: async (file: File) => file }));

function openForm(challenge: Partial<ChallengeWithRelations>) {
  const send = mockApi({ "POST /api/collections/validations/records": makeValidation() });
  const user = renderApp(
    <ValidationForm challenge={makeChallenge(challenge)} participation={makeParticipation()} />,
  );
  return { send, user };
}

const submitButton = () => screen.getByRole("button", { name: "Envoyer la preuve" });

beforeEach(() => {
  pb.authStore.save(makeToken(), makeUser());
  URL.createObjectURL = (file) => `blob:${(file as File).name}`;
  URL.revokeObjectURL = () => {};
});

describe("ValidationForm", () => {
  it("n'envoie un lien qu'une fois le champ rempli", async () => {
    const { send, user } = openForm({ proof_type: ["link"] });
    expect(submitButton()).toBeDisabled();

    await user.type(screen.getByLabelText("Lien de la preuve"), "https://isati.org/photo");
    await user.click(submitButton());

    await waitFor(() => expect(send).toHaveBeenCalledOnce());
    expect(send.mock.calls[0]?.[1].body).toMatchObject({
      challenge: "defi1",
      user: "user1",
      team: "equipe1",
      status: "pending",
      proof_text: "https://isati.org/photo",
    });
  });

  it.fails("refuse un lien qui n'est pas en https", async () => {
    const { send, user } = openForm({ proof_type: ["link"] });
    await user.type(screen.getByLabelText("Lien de la preuve"), "http://isati.org");
    await user.click(submitButton());
    const isSent = await waitFor(() => expect(send).toHaveBeenCalled(), { timeout: 200 }).then(() => true, () => false);
    expect(isSent).toBe(false);
  });

  it("change de champ selon le type de preuve choisi", async () => {
    const { user } = openForm({ proof_type: ["image", "link"] });
    expect(screen.getByText("Aucune image")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Lien" }));
    expect(screen.getByLabelText("Lien de la preuve")).toBeInTheDocument();
    expect(screen.queryByText("Aucune image")).not.toBeInTheDocument();
  });

  it("ne garde pas plus d'images que le maximum du défi", async () => {
    openForm({ proof_type: ["image"], proof_count: 2 });
    const files = ["a.png", "b.png", "c.png"].map((name) => new File(["image"], name, { type: "image/png" }));
    fireEvent.change(document.querySelector("input[type=file]")!, { target: { files } });

    expect(await screen.findAllByRole("img")).toHaveLength(2);
    expect(screen.getByText("2 / 2")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Ajouter" })).toBeDisabled();
    expect(submitButton()).toBeEnabled();
  });
});
