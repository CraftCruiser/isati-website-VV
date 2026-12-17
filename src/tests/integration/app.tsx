import { QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import { MemoryRouter, useLocation } from "react-router";
import { afterAll, afterEach, beforeAll } from "vitest";
import App from "@/App";
import pb from "@/shared/lib/pocketbase";
import { queryClient } from "@/shared/lib/queryClient";
import type { UserWithRoles } from "@/shared/types/sharedTypes";
import { listOf } from "@/tests/api";
import { makeToken } from "@/tests/auth";

export const API = "http://127.0.0.1:8090/api";

export const server = setupServer(
  http.get(`${API}/collections/:name/records`, () => HttpResponse.json(listOf())),
  http.post(`${API}/files/token`, () => HttpResponse.json({ token: "" })),
  http.post(`${API}/collections/users/auth-refresh`, () =>
    HttpResponse.json({ token: pb.authStore.token, record: pb.authStore.record }),
  ),
);

export function setupApp() {
  beforeAll(() => server.listen({ onUnhandledFrame: "error" }));
  afterEach(() => {
    server.resetHandlers();
    queryClient.clear();
    pb.authStore.clear();
  });
  afterAll(() => server.close());
}

export function login(user: UserWithRoles) {
  pb.authStore.save(makeToken(), user);
}

function CurrentUrl() {
  return <span data-testid="url">{useLocation().pathname}</span>;
}

export function openApp(url: string) {
  render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[url]}>
        <App />
        <CurrentUrl />
      </MemoryRouter>
    </QueryClientProvider>,
  );

  return { user: userEvent.setup(), currentUrl: () => screen.getByTestId("url").textContent };
}
