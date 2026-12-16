import { beforeEach, describe, expect, it } from "vitest";
import pb from "@/shared/lib/pocketbase";
import { makeToken } from "@/tests/auth";
import { makeRole, makeUser } from "@/tests/fixtures";
import { useAuthStore } from "./useAuthStore";

const permissions = () => [...useAuthStore.getState().permissions];

beforeEach(() => {
  pb.authStore.clear();
});

describe("useAuthStore", () => {
  it("construit les clés action:resource de tous les rôles à la connexion", () => {
    const roles = [makeRole([["view", "wei_panel"], ["create", "teams"]]), makeRole([["view", "validations"]])];
    pb.authStore.save(makeToken(), makeUser({ expand: { roles } }));
    expect(useAuthStore.getState().user?.id).toBe("user1");
    expect(permissions()).toEqual(["view:wei_panel", "create:teams", "view:validations"]);
  });

  it("ne donne aucune permission sans rôle ou avec un rôle sans policy", () => {
    pb.authStore.save(makeToken(), makeUser());
    expect(permissions()).toEqual([]);
    pb.authStore.save(makeToken(), makeUser({ expand: { roles: [makeRole()] } }));
    expect(permissions()).toEqual([]);
  });

  it("ignore l'utilisateur et ses permissions si le token a expiré", () => {
    pb.authStore.save(makeToken(-60), makeUser({ expand: { roles: [makeRole([["all", "all"]])] } }));
    expect(useAuthStore.getState().user).toBeNull();
    expect(permissions()).toEqual([]);
  });
});
