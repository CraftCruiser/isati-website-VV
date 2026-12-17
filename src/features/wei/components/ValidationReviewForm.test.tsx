import { screen, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { mockApi } from "@/tests/api";
import { makeChallenge, makeValidation } from "@/tests/fixtures";
import { renderApp } from "@/tests/render";
import ValidationReviewForm from "./ValidationReviewForm";

function openReview() {
  const validation = makeValidation({ expand: { challenge: makeChallenge({ points: 10 }) } });
  const send = mockApi({ "PATCH /api/collections/validations/records/val1": validation });
  const user = renderApp(<ValidationReviewForm validation={validation} />);
  return { send, user };
}

describe("ValidationReviewForm", () => {
  it.each([
    ["ajoute le bonus aux points du défi", "5", 15],
    ["ne descend jamais sous 0 point", "-50", 0],
  ])("accepte la preuve et %s", async (_cas, delta, points) => {
    const { send, user } = openReview();
    const input = screen.getByLabelText("Bonus ou malus");
    await user.clear(input);
    await user.type(input, delta);
    await user.click(screen.getByRole("button", { name: "Valider la preuve" }));

    await waitFor(() => expect(send).toHaveBeenCalledOnce());
    expect(send.mock.calls[0]?.[1].body).toEqual({ status: "accepted", reason: "", points_awarded: points });
  });

  it("exige un motif pour refuser, et n'attribue alors aucun point", async () => {
    const { send, user } = openReview();
    await user.click(screen.getByRole("button", { name: "Refuser" }));
    await user.click(screen.getByRole("button", { name: "Refuser la preuve" }));
    expect(await screen.findByText("Un motif est requis pour refuser une preuve.")).toBeInTheDocument();
    expect(send).not.toHaveBeenCalled();

    await user.type(screen.getByLabelText("Motif du refus"), "Photo floue");
    await user.click(screen.getByRole("button", { name: "Refuser la preuve" }));
    await waitFor(() => expect(send).toHaveBeenCalledOnce());
    expect(send.mock.calls[0]?.[1].body).toEqual({ status: "refused", reason: "Photo floue", points_awarded: 0 });
  });
});
