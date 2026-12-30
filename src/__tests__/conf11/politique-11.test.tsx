/** Lot CONF11 : la politique 11 décrit les réponses à la lettre des envies (ENV1). */
import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

vi.mock("@/components/PageMeta", () => ({ default: () => null }));
vi.mock("@/components/layout/PublicHeader", () => ({ default: () => null }));
vi.mock("@/components/layout/PublicFooter", () => ({ default: () => null }));

import Privacy from "@/pages/Privacy";
import { LEGAL_VERSIONS } from "@/config/legalVersions";

const read = (p: string) => readFileSync(p, "utf8");
const show = (day: string, qs = "") => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date(`${day}T12:00:00Z`));
  return render(<MemoryRouter initialEntries={[`/confidentialite${qs}`]}><Privacy /></MemoryRouter>).container.textContent ?? "";
};
afterEach(() => { cleanup(); vi.useRealTimers(); });

describe("CONF11", () => {
  it("version 11 à sa date, article 3.11 complet, sans perdre la version 10", () => {
    const text = show("2026-12-30", "?version=11");
    expect(text).toContain("Version 11, publiée le 30 décembre 2026, en vigueur le 30 décembre 2026.");
    expect(text).toContain("3.11 Vos envies");
    for (const part of ["facultative et réservée à l'équipe", "intérêt légitime", "modifier depuis le lien reçu", "effacée avec votre compte"]) expect(text).toContain(part);
    expect(text).toContain("Matomo Cloud");
  });
  it("la version 10 reste lisible telle quelle, avant la date et sur demande", () => {
    expect(show("2026-12-29")).not.toContain("3.11 Vos envies");
    cleanup();
    expect(show("2026-12-30", "?version=10")).not.toContain("3.11 Vos envies");
  });
  it("même date dans le site et en base, copies identiques", () => {
    const v = LEGAL_VERSIONS.find((x) => x.document === "privacy" && x.version === "11")!;
    const sql = read("scripts/db/a-appliquer/conf11.sql");
    expect(sql).toContain(`('privacy', '11', DATE '${v.publishedOn}', DATE '${v.effectiveOn}', ${v.requiresReaccept})`);
    expect(read("drizzle/migrations/0282_conf11_envies.sql")).toBe(sql);
  });
});
