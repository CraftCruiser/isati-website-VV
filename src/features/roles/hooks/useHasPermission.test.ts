import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import pb from "@/shared/lib/pocketbase";
import { makeToken } from "@/tests/auth";
import { makeRole, makeUser } from "@/tests/fixtures";
import useHasPermission from "./useHasPermission";

function login(action: string, resource: string) {
  pb.authStore.save(makeToken(), makeUser({ expand: { roles: [makeRole([[action, resource]])] } }));
}

const can = (action: string, resource: string) => renderHook(() => useHasPermission(action, resource)).result.current;

beforeEach(() => {
  pb.authStore.clear();
});

describe("useHasPermission", () => {
  it("accepte la permission exacte et refuse les autres", () => {
    login("view", "wei_panel");
    expect(can("view", "wei_panel")).toBe(true);
    expect(can("update", "wei_panel")).toBe(false);
    expect(can("view", "validations")).toBe(false);
  });

  it("accepte tout avec all:all", () => {
    login("all", "all");
    expect(can("delete", "teams")).toBe(true);
  });

  it("retire la permission dès la déconnexion", () => {
    login("view", "wei_panel");
    const { result } = renderHook(() => useHasPermission("view", "wei_panel"));
    act(() => pb.authStore.clear());
    expect(result.current).toBe(false);
  });
});
