import { describe, it, expect } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { render, screen } from "@testing-library/react";
import { CITY_OUTINGS } from "@/data/cityGuideOutings";
import { CITY_FACTS } from "@/data/cityGuideFacts";
import { GUIDE_OVERRIDES } from "@/data/guideOverrides";
import { GUIDE_WITNESSES } from "@/lib/guideMeta";
import { leashEverywhere, outingRouteUrl, seasonBands, telHref, todayPercent } from "@/lib/guideOutings";
import { OutingsList, OutingsSeason } from "@/components/guides/GuideOutings";

// Lot GVIL14 (01/01/2027) : guides de ville autour de vraies sorties, maquette d'Annecy validée par Jérémie.
const CITIES = Object.entries(CITY_OUTINGS);

describe("GVIL14, contenu", () => {
  it("aucune ville mesurée jusqu'au 18/01/2027 n'entre avant la lecture", () => {
    const mesurees = ["nice", "toulon", "rouen", "saint-etienne", "villeurbanne", "pau", "quimper", "valence", "colmar", "thonon-les-bains", ...GUIDE_WITNESSES];
    for (const [slug] of CITIES) expect(mesurees).not.toContain(slug);
  });
  it("chaque ville a ses sources, ses faits, et des sorties complètes", () => {
    for (const [slug, c] of CITIES) {
      expect(GUIDE_OVERRIDES[slug].sources.length, slug).toBeGreaterThanOrEqual(3);
      expect(CITY_FACTS[slug], slug).toBeDefined();
      expect(c.outings.length, slug).toBeGreaterThanOrEqual(3);
      for (const o of c.outings) for (const v of [o.when, o.title, o.facts, o.text, o.rule, o.to]) expect(v.trim().length, `${slug} ${o.title}`).toBeGreaterThan(3);
      for (const chip of c.chips) expect(c.outings[chip.target - 1], `${slug} ${chip.label}`).toBeDefined();
      for (const v of c.vets) expect(v.phone, slug).toMatch(/^0\d( \d\d){4}$/);
    }
  });
  it("titres courts, ponctuation et mots de la maison", () => {
    for (const [slug, c] of CITIES) {
      const o = GUIDE_OVERRIDES[slug];
      expect(o.metaTitle.length, slug).toBeLessThanOrEqual(60);
      expect(o.metaDescription.length, slug).toBeLessThanOrEqual(155);
      const blob = JSON.stringify(c);
      expect(blob, slug).not.toMatch(/[–—]/);
      expect(blob, slug).not.toMatch(/voisin/i);
    }
  });
  it("chaque photo existe et la page cite ses auteurs", () => {
    for (const [slug, c] of CITIES) {
      for (const src of [c.hero.src, c.hero.mobile, ...c.outings.flatMap((o) => (o.photo ? [o.photo.src] : []))]) expect(existsSync(`public${src}`), src).toBe(true);
      expect(c.credits.map((x) => x.text).join(" "), slug).toMatch(/licence/i);
    }
  });
});

describe("GVIL14, calendrier de la laisse", () => {
  const s = CITY_OUTINGS.annecy.season!;
  it("les deux bornes comptent", () => {
    expect(["2027-04-14", "2027-04-15", "2027-06-30", "2027-07-01"].map((d) => leashEverywhere(s, d))).toEqual([false, true, true, false]);
  });
  it("la frise couvre l'année et le 1er janvier est à gauche", () => {
    expect(seasonBands(s).reduce((a, b) => a + b)).toBeCloseTo(100);
    expect(seasonBands(s)[0] + seasonBands(s)[1]).toBeCloseTo(50);
    expect(todayPercent("2027-01-01")).toBe(0);
    expect(todayPercent("2027-12-31")).toBeLessThan(100);
  });
  it("le titre suit le jour", () => {
    const { rerender } = render(<OutingsSeason season={s} today="2027-01-01" />);
    expect(screen.getByRole("heading").textContent).toBe(s.freeNow);
    rerender(<OutingsSeason season={s} today="2027-05-02" />);
    expect(screen.getByRole("heading").textContent).toBe(s.leashNow);
  });
});

describe("GVIL14, écran", () => {
  it("chaque numéro de la carte mène à sa sortie", () => {
    const { container } = render(<OutingsList data={CITY_OUTINGS.annecy} />);
    const links = [...container.querySelectorAll("svg a")].map((a) => a.getAttribute("href"));
    expect(links).toHaveLength(5);
    for (const l of links) expect(container.querySelector(l!)).not.toBeNull();
  });
  it("itinéraire et appel", () => {
    expect(outingRouteUrl({ to: "Plage de Glière, Doussard" })).toContain("destination=Plage%20de%20Gli%C3%A8re%2C%20Doussard");
    expect(telHref("04 50 23 36 95")).toBe("tel:+33450233695");
  });
  it("la page ne garde qu'une seule action peinte", () => {
    const page = readFileSync("src/pages/GuideDetail.tsx", "utf8");
    expect(page).toContain("{!outings && <HouseSittingGuideInsert");
    expect(page).toContain("{hasCityPage && !outings && (");
  });
});
