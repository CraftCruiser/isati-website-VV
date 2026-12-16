import { describe, expect, it } from "vitest";
import type { ValidationWithRelations } from "@/shared/types/sharedTypes";
import { makeValidation } from "@/tests/fixtures";
import proofFiles, { proofThumbUrl } from "./proof";

const FILES_URL = "http://127.0.0.1:8090/api/files/validations/val1";

const validation = makeValidation({
  proof_file: ["photo.jpg", "FILM.MP4"] as unknown as ValidationWithRelations["proof_file"],
});

describe("fichiers de preuve", () => {
  it("donne l'adresse de chaque fichier et reconnaît les vidéos", () => {
    expect(proofFiles(validation, "jeton")).toEqual([
      { name: "photo.jpg", url: `${FILES_URL}/photo.jpg?token=jeton`, isVideo: false },
      { name: "FILM.MP4", url: `${FILES_URL}/FILM.MP4?token=jeton`, isVideo: true },
    ]);
  });

  it("demande une miniature pour une image, pas pour une vidéo", () => {
    const [photo, film] = proofFiles(validation, "jeton");
    expect(proofThumbUrl(validation, photo!, "100x100", "jeton")).toContain("thumb=100x100");
    expect(proofThumbUrl(validation, film!, "100x100", "jeton")).toBe(`${FILES_URL}/FILM.MP4?token=jeton`);
  });
});
