import { describe, expect, it } from "vitest";
import { formatRelative, formatRemaining, fromDateTimeInput, parsePbDate, toDateTimeInput } from "./dates";

const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

describe("parsePbDate", () => {
  it("lit le format de PocketBase (espace au lieu du T)", () => {
    expect(parsePbDate("2026-09-18 16:30:00.000Z")?.toISOString()).toBe("2026-09-18T16:30:00.000Z");
  });

  it("renvoie null pour une date vide ou invalide", () => {
    expect(parsePbDate("")).toBeNull();
    expect(parsePbDate("pas une date")).toBeNull();
  });
});

describe("champs de saisie de date", () => {
  it("affiche l'heure française, en été comme en hiver", () => {
    expect(toDateTimeInput("2026-07-01 10:00:00.000Z")).toBe("2026-07-01T12:00");
    expect(toDateTimeInput("2026-01-05 08:05:00.000Z")).toBe("2026-01-05T09:05");
  });

  it("redonne la même date après un aller-retour", () => {
    const iso = "2026-09-18T22:30:00.000Z";
    expect(fromDateTimeInput(toDateTimeInput(iso))).toBe(iso);
  });
});

describe("formatRemaining", () => {
  it("n'affiche les jours qu'à partir de 24 h", () => {
    expect(formatRemaining(0)).toBe("00:00:00");
    expect(formatRemaining(DAY - 1000)).toBe("23:59:59");
    expect(formatRemaining(DAY)).toBe("1 j 00:00:00");
  });
});

describe("formatRelative", () => {
  const now = Date.parse("2026-09-15T12:00:00.000Z");
  const format = (offset: number) => formatRelative(new Date(now + offset), now);

  it.each([
    ["1 minute", MINUTE, "à l'instant", "dans 1 minute"],
    ["1 heure", -HOUR, "il y a 59 minutes", "il y a 1 heure"],
    ["1 jour", DAY, "dans 23 heures", "demain"],
    ["7 jours", -7 * DAY, "il y a 6 jours", "8 sept."],
  ])("change d'unité exactement à %s", (_cas, limit, before, after) => {
    expect(format(limit - Math.sign(limit) * 1000)).toBe(before);
    expect(format(limit)).toBe(after);
  });
});
