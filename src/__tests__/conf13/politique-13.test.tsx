/** Lot CONF13 : la politique 13 dit ce que montre la page publique d'un membre. */
import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

vi.mock("@/components/PageMeta", () => ({ default: () => null }));
vi.mock("@/components/layout/PublicHeader", () => ({ default: () => null }));
vi.mock("@/components/layout/PublicFooter", () => ({ default: () => null }));

import Privacy from "@/pages/Privacy";
import { LEGAL_VERSIONS } from "@/config/legalVersions";

const show = (day: string, qs = "") => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date(`${day}T12:00:00Z`));
  return render(<MemoryRouter initialEntries={[`/confidentialite${qs}`]}><Privacy /></MemoryRouter>).container.textContent ?? "";
};
afterEach(() => { cleanup(); vi.useRealTimers(); });

describe("CONF13", () => {
  it("version 13 à sa date : foyer et photos de gardien", () => {
    const text = show("2027-01-01", "?version=13");
    expect(text).toContain("Version 13, publiée le 1er janvier 2027, en vigueur le 1er janvier 2027.");
    for (const part of ["Votre foyer : les photos que vous ajoutez à la galerie de votre maison", "Vos photos de gardien : elles sont réservées aux membres connectés, sauf si vous choisissez", "ainsi que les autres photos du logement sur l'annonce", "3.13 Parrainage"]) expect(text).toContain(part);
    expect(text).not.toMatch(/[\u2013\u2014]/);
  });
  it("la version 12 garde son texte, la veille et par son adresse", () => {
    for (const [day, qs] of [["2026-12-31", "?version=12"], ["2027-01-01", "?version=12"]]) {
      const text = show(day, qs);
      expect(text).toContain("Les dates exactes et les autres photos du logement sont réservées aux membres connectés.");
      expect(text).not.toContain("Vos photos de gardien");
      cleanup();
    }
  });
  it("même date dans le site et en base, copies identiques", () => {
    const v = LEGAL_VERSIONS.find((x) => x.document === "privacy" && x.version === "13")!;
    const sql = readFileSync("scripts/db/a-appliquer/conf13.sql", "utf8");
    expect(sql).toContain(`('privacy', '13', DATE '${v.publishedOn}', DATE '${v.effectiveOn}', ${v.requiresReaccept})`);
    expect(readFileSync("drizzle/migrations/0290_conf13_page_publique.sql", "utf8")).toBe(sql);
  });
});
