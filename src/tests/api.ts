import { ClientResponseError } from "pocketbase";
import { vi } from "vitest";
import pb from "@/shared/lib/pocketbase";

export function mockApi(routes: Record<string, unknown>) {
  return vi.spyOn(pb, "send").mockImplementation(async (path, options) => {
    const route = `${options.method ?? "GET"} ${path}`;
    if (!(route in routes)) throw new Error(`Appel non prévu : ${route}`);
    const response = routes[route];
    if (response instanceof Error) throw response;
    return response;
  });
}

export function listOf(...items: unknown[]) {
  return { page: 1, perPage: 1000, totalItems: items.length, totalPages: 1, items };
}

export function apiError(field: string, code: string, message = "") {
  return new ClientResponseError({
    status: 400,
    response: { message: "Erreur", data: { [field]: { code, message } } },
  });
}
