/** Lot CGU12 : CGU 12 et politique 15 (groupes de sortie), calendrier, fenêtre d'accord et tâches planifiées. */
import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

vi.mock("@/components/PageMeta", () => ({ default: () => null }));
vi.mock("@/components/layout/PublicHeader", () => ({ default: () => null }));
vi.mock("@/components/layout/PublicFooter", () => ({ default: () => null }));

import Privacy from "@/pages/Privacy";
import Terms from "@/pages/Terms";
import { LEGAL_VERSIONS, versionInForce } from "@/config/legalVersions";
import { reacceptCheckboxLabel } from "@/lib/legalReaccept";
import { volunteerNotifyOpen } from "@/lib/volunteerAvailability";
import { REACCEPT_SUMMARY_V12 } from "@/components/legal/LegalReacceptGate";

const at = (day: string) => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date(`${day}T12:00:00Z`)); };
const show = (Page: () => React.JSX.Element, day: string, url: string) => {
  at(day);
  return (render(<MemoryRouter initialEntries={[url]}><Page /></MemoryRouter>).container.textContent ?? "").replace(/\u00a0/g, " ");
};
afterEach(() => { cleanup(); vi.useRealTimers(); });

describe("CGU12", () => {
  it("les CGU 12 s'appliquent le jour même, avec l'article 7 ter complet", () => {
    const text = show(Terms, "2026-12-30", "/cgu");
    expect(text).toContain("Version 12, publiée le 30 décembre 2026, en vigueur le 30 décembre 2026.");
    for (let i = 1; i <= 9; i++) expect(text, `7 ter.${i}`).toContain(`7 ter.${i} `);
    for (const part of ["Capitaine : membre du groupe", "formation de groupes de sortie", "d'entrer dans un groupe, d'y rester ou de le quitter", "ski hors-piste", "les messages d'un groupe de sortie", "Mise en avant des contenus"]) expect(text).toContain(part);
    expect(text).not.toMatch(/[\u2013\u2014]|perron/i);
    cleanup();
    expect(show(Terms, "2026-12-30", "/cgu?version=11")).not.toContain("7 ter");
  });

  it("la politique 15 l'emporte sur les textes 12 à 14, datés d'avance, et les reprend", () => {
    for (const day of ["2026-12-30", "2026-12-31", "2027-01-01", "2027-01-02"]) expect(versionInForce("privacy", day).version, day).toBe("15");
    // Dès le 3 janvier 2027, la 16 (lot ALM16, échanges avec Alma) la suit et garde ses articles.
    expect(versionInForce("privacy", "2027-01-03").version).toBe("16");
    expect(show(Privacy, "2027-01-03", "/confidentialite")).toContain("3.15 Groupes de sortie");
    cleanup();
    const text = show(Privacy, "2026-12-30", "/confidentialite");
    for (const part of ["Version 15, publiée le 30 décembre 2026", "3.12 Vos goûts", "3.13 Parrainage", "3.14 Aider une association", "3.15 Groupes de sortie", "Messages entre deux membres : durée du compte", "puis 30 jours après sa fermeture"]) expect(text).toContain(part);
    expect(text).not.toMatch(/perron/i);
    cleanup();
    expect(show(Privacy, "2027-01-03", "/confidentialite?version=14")).not.toContain("3.15");
  });

  it("la case email des associations garde sa date du 2 janvier", () => {
    at("2026-12-30"); expect(volunteerNotifyOpen()).toBe(false);
    at("2027-01-02"); expect(volunteerNotifyOpen()).toBe(true);
  });

  it("la fenêtre demande un accord sur la version 12 et dit l'essentiel", () => {
    expect(reacceptCheckboxLabel("2026-12-30")).toContain("Conditions Générales d'Utilisation (version 12)");
    expect(REACCEPT_SUMMARY_V12.join(" ")).toContain("sans prénom ni photo");
  });

  it("mêmes dates en base, copies identiques, une tâche par heure et une par nuit", () => {
    const sql = readFileSync("scripts/db/a-appliquer/cgu12.sql", "utf8");
    expect(readFileSync("drizzle/migrations/0299_cgu12_groupes.sql", "utf8")).toBe(sql);
    for (const [doc, n] of [["cgu", "12"], ["privacy", "15"]]) {
      const v = LEGAL_VERSIONS.find((x) => x.document === doc && x.version === n)!;
      expect(sql).toContain(`('${doc}', '${n}', DATE '${v.publishedOn}', DATE '${v.effectiveOn}', ${v.requiresReaccept})`);
    }
    expect(sql).toContain("cron.schedule('perrons-tick', '22 * * * *'");
    expect(sql).toContain("cron.schedule('perrons-purge', '47 2 * * *'");
  });
});
