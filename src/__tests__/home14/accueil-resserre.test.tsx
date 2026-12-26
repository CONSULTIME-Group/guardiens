/**
 * Lot HOME14 (26/12/2026, maquette https://claude.ai/artifact/DLFFuT6H8igm4mZMmF6YsV,
 * « Oui, go, vas-y » de Jérémie à 22 h 02) : l'accueil passe de onze blocs à huit.
 */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { guidesText, homeActivities } from "@/components/landing/HomeActivities";
import { AFFINITY_ROWS, AFFINITY_SCORE, CHOOSE_STEPS, HomeChoose } from "@/components/landing/HomeChoose";
import { HOME_FACTS, HomeFacts } from "@/components/landing/HomeFacts";
import { homeReviews, type HomeSocialProof } from "@/lib/homeSocialProof";
import { NAV_DEFS } from "@/components/layout/PublicHeader";

const read = (p: string) => readFileSync(p, "utf8");
const fr = JSON.parse(read("src/i18n/locales/fr/common.json"));

describe("HOME14 · usages", () => {
  it("quatre usages, un seul lien chacun, la garde vers sa page guide", () => {
    const activities = homeActivities(150);
    expect(activities.map((a) => a.title)).toEqual(["Garder une maison", "Se rendre service", "Se retrouver", "Se balader"]);
    expect(activities.map((a) => a.link.to)).toEqual(["/house-sitting", "/petites-missions", "/sorties", "/guides"]);
  });

  it("le nombre de guides est lu en base, la phrase s'en passe sinon", () => {
    expect(guidesText(150)).toContain("150 guides de ville");
    expect(guidesText(null)).toContain("nos guides de ville");
    expect(guidesText(0)).not.toMatch(/\d/);
  });

  it("aucun compteur écrit en dur sur l'accueil", () => {
    for (const f of ["src/pages/Landing.tsx", "src/components/landing/LiveListingsStrip.tsx", "src/components/landing/HomeActivities.tsx"]) {
      expect(read(f), f).not.toMatch(/\d+ (guides|gardes ouvertes|coups de main attendent|membres inscrits)(?! »)[^»]*<\//);
    }
  });
});

describe("HOME14 · choisir", () => {
  it("trois étapes et un exemple d'affinité honnête", () => {
    expect(CHOOSE_STEPS.map((s) => s.title)).toEqual(["Vous publiez", "Les membres proches répondent", "Vous décidez"]);
    expect(AFFINITY_ROWS.map((r) => r.criterion)).toEqual(["Animaux", "Rythme de vie", "Présence", "Distance"]);
    expect(AFFINITY_ROWS.some((r) => r.level === "near")).toBe(true);
    expect(AFFINITY_SCORE).toBeLessThan(100);
    render(<HomeChoose />);
    expect(screen.getByRole("img", { name: /88 pour cent/ })).toBeTruthy();
  });
});

describe("HOME14 · avis, histoire et faits", () => {
  const proof = (id: string, length: number, day: string): HomeSocialProof => ({ proof_type: "avis", first_name: id, city: "Lyon", proof_text: "a".repeat(length), happened_at: `${day}T10:00:00Z` });

  it("trois avis, ceux qui racontent une garde d'abord, les plus récents en tête", () => {
    const items = [proof("court", 90, "2026-12-07"), proof("a", 400, "2026-12-02"), proof("moyen", 130, "2026-12-02"), proof("b", 230, "2026-10-09"), proof("c", 350, "2026-10-05"), proof("d", 350, "2026-10-01")];
    expect(homeReviews(items).map((i) => i.first_name)).toEqual(["a", "b", "c"]);
    expect(homeReviews(items.slice(0, 3)).map((i) => i.first_name)).toEqual(["a", "court", "moyen"]);
  });

  it("l'histoire tient en un paragraphe signé", () => {
    expect(fr.landing.manifesto.text).toContain("37 maisons gardées en cinq ans");
    expect(fr.landing.manifesto.signature).toBe("Jérémie et Elisa");
  });

  it("quatre faits, sans promesse de durée", () => {
    expect(HOME_FACTS).toHaveLength(4);
    expect(JSON.stringify(HOME_FACTS)).not.toMatch(/à vie|toujours gratuit|[—–]/);
    render(<MemoryRouter><HomeFacts /></MemoryRouter>);
    expect(screen.getByRole("heading", { name: "Guardiens en bref" })).toBeTruthy();
  });
});

describe("HOME14 · menu", () => {
  it("la garde de maison entre au menu, les associations restent sur l'accueil et au pied de page", () => {
    expect(NAV_DEFS.map((l) => l.to)).toEqual(["/annonces", "/house-sitting", "/petites-missions", "/guides", "/tarifs", "/actualites"]);
    for (const l of NAV_DEFS) expect(fr.nav[l.shortKey ?? l.key], l.key).toBeTruthy();
    expect(read("src/components/landing/HomeActivities.tsx")).toContain('to="/associations"');
    expect(read("src/components/layout/PublicFooter.tsx")).toContain('to="/associations"');
  });
});
