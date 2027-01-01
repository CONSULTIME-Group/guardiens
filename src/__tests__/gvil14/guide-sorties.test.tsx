import { describe, it, expect } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { fireEvent, render, screen } from "@testing-library/react";
import { CITY_OUTINGS } from "@/data/cityGuideOutings";
import { CITY_FACTS } from "@/data/cityGuideFacts";
import { GUIDE_OVERRIDES } from "@/data/guideOverrides";
import { GUIDE_WITNESSES } from "@/lib/guideMeta";
import { dogSitters, dogSittersLine, isSnowSeason, leashEverywhere, outingRouteUrl, telHref } from "@/lib/guideOutings";
import { OutingsList, OutingsParks, OutingsSeason } from "@/components/guides/GuideOutings";
import type { CitySitter } from "@/lib/citySitters";

// Lot GVIL14 (01/01/2027) : guides de ville autour de vraies sorties, troisième maquette d'Annecy validée par Jérémie.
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
      for (const o of c.outings) for (const v of [o.time, o.title, o.hint, o.facts, o.text, o.to, o.goal, o.photo.alt, o.photo.caption]) expect(v.trim().length, `${slug} ${o.title}`).toBeGreaterThan(3);
      expect(c.departmentCode, slug).toMatch(/^(\d{2,3}|2[AB])$/);
      for (const p of c.practical) if (p.phone) expect(p.phone, slug).toMatch(/^0\d( \d\d){4}$/);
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
      for (const src of [c.hero.src, c.hero.mobile, c.ownerPhoto.src, ...c.outings.map((o) => o.photo.src)]) expect(existsSync(`public${src}`), src).toBe(true);
      expect(c.credits.map((x) => x.text).join(" "), slug).toMatch(/licence/i);
    }
  });
});

describe("GVIL14, calendrier de la laisse", () => {
  const s = CITY_OUTINGS.annecy.season!;
  it("les deux bornes comptent", () => {
    expect(["2027-04-14", "2027-04-15", "2027-06-30", "2027-07-01"].map((d) => leashEverywhere(s, d))).toEqual([false, true, true, false]);
  });
  it("la neige ne se montre que l'hiver", () => {
    expect(["2026-12-01", "2027-02-28", "2027-03-01", "2027-07-14"].map(isSnowSeason)).toEqual([true, true, false, false]);
  });
  it("le titre suit le jour", () => {
    const { rerender } = render(<OutingsSeason season={s} today="2027-01-01" />);
    expect(screen.getByRole("heading").textContent).toBe(s.free.title);
    rerender(<OutingsSeason season={s} today="2027-05-02" />);
    expect(screen.getByRole("heading").textContent).toBe(s.leash.title);
  });
});

describe("GVIL14, écran", () => {
  const { outings } = CITY_OUTINGS.annecy;
  const expanded = () => screen.getAllByRole("button").map((b) => b.getAttribute("aria-expanded") === "true");
  it("toutes les sorties sont dans la page, une seule est ouverte", () => {
    const { container } = render(<OutingsList outings={outings} />);
    for (const o of outings) expect(container.textContent).toContain(o.text);
    expect(expanded()).toEqual([true, false, false, false, false]);
    for (const b of screen.getAllByRole("button")) expect(document.getElementById(b.getAttribute("aria-controls")!)).not.toBeNull();
    fireEvent.click(screen.getByRole("button", { name: /Roc de Chère/ }));
    expect(expanded()).toEqual([false, false, true, false, false]);
  });
  it("les gardiens montrés ont une photo et gardent des chiens", () => {
    const g = (id: string, facts: string[], nearby = false, avatar_url: string | null = "x"): CitySitter => ({ id, first_name: id, avatar_url, city: "Annecy", identity_verified: true, nearby, facts });
    const list = [g("a", ["Chats"]), g("b", ["Chiens et chats"]), g("c", ["Tous les animaux"], true), g("d", []), g("e", ["Chiens"], false, null)];
    expect(dogSitters(list).map((s) => s.id)).toEqual(["b", "c"]);
    expect(dogSittersLine(dogSitters(list), "Annecy")).toBe("Ces deux gardiens accueillent les chiens, à Annecy et à proximité.");
    expect(dogSittersLine([{ nearby: true }], "Annecy")).toBe("Ce gardien accueille les chiens et intervient à Annecy.");
    expect(dogSittersLine([], "Annecy")).toBe("");
  });
  it("la liste complète des parcs reste dans la page, repliée", () => {
    const { container } = render(<OutingsParks facts={CITY_FACTS.marseille} />);
    expect(container.querySelector("details")!.open).toBe(false);
    expect(container.querySelectorAll("li")).toHaveLength(CITY_FACTS.marseille.parks.length);
    for (const slug of ["lyon", "marseille", "toulouse", "paris"]) expect(CITY_OUTINGS[slug].parksList, slug).toBe(true);
  });
  it("itinéraire et appel", () => {
    expect(outingRouteUrl({ to: "Plage de Glière, Doussard" })).toContain("destination=Plage%20de%20Gli%C3%A8re%2C%20Doussard");
    expect(telHref("04 50 23 36 95")).toBe("tel:+33450233695");
    expect(telHref("06 92 88 27 28")).toBe("tel:+262692882728");
    expect(telHref("02 62 72 22 29")).toBe("tel:+262262722229");
  });
  it("la page ne garde qu'une seule action peinte", () => {
    const page = readFileSync("src/pages/GuideDetail.tsx", "utf8");
    expect(page).toContain("{!outings && <HouseSittingGuideInsert");
    expect(page).toContain("{hasCityPage && !outings && (");
  });
});
