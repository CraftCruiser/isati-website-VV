import { ClientResponseError } from "pocketbase";
import { describe, expect, it } from "vitest";
import { getFieldError, getFirstErrorMessage, hasErrorCode } from "./pocketbase-errors";

function makeError(data?: Record<string, { code: string; message: string }>) {
  return new ClientResponseError({ status: 400, response: { message: "Message général", data } });
}

const known = makeError({ email: { code: "validation_not_unique", message: "Value must be unique." } });
const unknown = makeError({ email: { code: "code_inconnu", message: "Message du serveur" } });

describe("erreurs PocketBase", () => {
  it("traduit un code connu", () => {
    expect(getFieldError(known, "email")).toBe("Cette adresse email est déjà utilisée.");
    expect(getFirstErrorMessage(known)).toBe("Cette adresse email est déjà utilisée.");
  });

  it("affiche le message du serveur si le code est inconnu", () => {
    expect(getFieldError(unknown, "email")).toBe("Message du serveur");
    expect(getFirstErrorMessage(unknown)).toBe("Message du serveur");
  });

  it("reconnaît un code d'erreur", () => {
    expect(hasErrorCode(known, "validation_not_unique")).toBe(true);
    expect(hasErrorCode(known, "email_not_verified")).toBe(false);
  });

  it("ne plante pas sans détail ou sans erreur", () => {
    expect(getFirstErrorMessage(makeError())).toBe("Message général");
    expect(getFieldError(makeError(), "email")).toBeUndefined();
    expect(hasErrorCode(makeError(), "email_not_verified")).toBe(false);
    expect(getFirstErrorMessage(null)).toBeUndefined();
  });
});
