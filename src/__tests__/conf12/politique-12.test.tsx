/** Lot CONF12 : la politique 12 décrit les réponses de l'accueil (ACC1) et le parrainage (PAR1). */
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

describe("CONF12", () => {
  it("version 12 à sa date : accueil, parrainage et fiche publique", () => {
    const text = show("2026-12-31", "?version=12");
    expect(text).toContain("Version 12, publiée le 31 décembre 2026, en vigueur le 31 décembre 2026.");
    for (const part of ["3.12 Vos goûts et vos réponses à l'accueil", "3.13 Parrainage", "à partir de dix et sans nommer personne", "la région où vous rêvez d'aller, les animaux que vous gardez", "arrêt sans motif depuis votre profil", "Goûts et réponses à l'accueil : durée du compte"]) expect(text).toContain(part);
    expect(text).not.toMatch(/[\u2013\u2014]/);
  });
  it("les versions 10 et 11 restent lisibles telles quelles", () => {
    for (const [day, qs] of [["2026-12-30", "?version=11"], ["2026-12-31", "?version=11"], ["2026-12-31", "?version=10"]]) {
      const text = show(day, qs); expect(text).not.toContain("3.12"); expect(text).not.toContain("Parrainage"); expect(text).not.toContain("rêvez d'aller"); cleanup();
    }
  });
  it("même date dans le site et en base, copies identiques", () => {
    const v = LEGAL_VERSIONS.find((x) => x.document === "privacy" && x.version === "12")!;
    const sql = read("scripts/db/a-appliquer/conf12.sql");
    expect(sql).toContain(`('privacy', '12', DATE '${v.publishedOn}', DATE '${v.effectiveOn}', ${v.requiresReaccept})`);
    expect(read("drizzle/migrations/0285_conf12_reponses.sql")).toBe(sql);
  });
});
