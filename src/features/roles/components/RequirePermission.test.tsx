import { screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { Route, Routes } from "react-router";
import { beforeEach, describe, expect, it } from "vitest";
import pb from "@/shared/lib/pocketbase";
import { makeToken } from "@/tests/auth";
import { makeRole, makeUser } from "@/tests/fixtures";
import { renderApp } from "@/tests/render";
import RequirePermission from "./RequirePermission";

function login(action: string, resource: string) {
  const roles = [makeRole([[action, resource]])];
  pb.authStore.save(makeToken(), makeUser({ expand: { roles } }));
}

function openPanel(fallback?: ReactNode) {
  renderApp(
    <Routes>
      <Route path="/" element={<p>Accueil</p>} />
      <Route
        element={
          <RequirePermission
            action="view"
            resource="wei_panel"
            fallback={fallback}
          />
        }
      >
        <Route path="/panel" element={<p>Panel WEI</p>} />
      </Route>
    </Routes>,
    "/panel",
  );
}

beforeEach(() => {
  pb.authStore.clear();
});

describe("RequirePermission", () => {
  it("affiche la page si l'utilisateur a la permission", () => {
    login("view", "wei_panel");
    openPanel();
    expect(screen.getByText("Panel WEI")).toBeInTheDocument();
  });

  it("renvoie à l'accueil si l'utilisateur a une autre permission", () => {
    login("view", "teams");
    openPanel();
    expect(screen.getByText("Accueil")).toBeInTheDocument();
    expect(screen.queryByText("Panel WEI")).not.toBeInTheDocument();
  });

  it("affiche le contenu de remplacement s'il y en a un", () => {
    openPanel(<p>Accès refusé</p>);
    expect(screen.getByText("Accès refusé")).toBeInTheDocument();
    expect(screen.queryByText("Panel WEI")).not.toBeInTheDocument();
  });
});
