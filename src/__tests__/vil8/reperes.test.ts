/** Lot VIL8 : le résumé des repères locaux suit les guides de ville, qui font foi. */
import { describe, expect, it } from "vitest";
import { CITY_FACTS } from "@/data/cityGuideFacts";
import { getCityLocalFacts, LOCAL_FACT_SLUGS } from "@/data/cityLocalFacts";

/** Annecy, Aix-en-Provence, Clermont-Ferrand (GVIL19), Nîmes, Le Mans, Brest, Tours (GVIL20), Saint-Denis, Amiens et Limoges (GVIL21) : leur page ville fait partie du test des titres, on n'y ajoute rien avant le bilan du 28/01/2027 (GVIL13). */
const EN_ATTENTE = ["annecy", "aix-en-provence", "clermont-ferrand", "nimes", "le-mans", "brest", "tours", "saint-denis", "amiens", "limoges"];
const norm = (s: string) => s.toLowerCase().replace(/\s+/g, " ");
/** Suites de mots en majuscule qui nomment un lieu : « Parc du Thabor », « Jardin en Mouvement ». */
const PLACES = /(?:Parc|Jardins?|Square|Forêt|Quai|Prairies?|Lac|Caniplage|Anse|Sentier|Coulée|Bois|Île|Plage|Mahana)(?: (?:de la|de l'|des|du|de|en|d'|verte|naturel urbain|public|floral|botanique|suspendus|extraordinaire|villa|plage|douaniers|clos))*(?: ?(?:[A-ZÀ-ÖØ-Þ0-9][\p{L}\p{N}'-]*|(?<=')[A-ZÀ-Þ]?\p{L}+))*/gu;

describe("VIL8, repères locaux", () => {
  it("couvre les villes des guides, à la même date de lecture", () => {
    expect([...LOCAL_FACT_SLUGS].sort()).toEqual(Object.keys(CITY_FACTS).filter((s) => !EN_ATTENTE.includes(s)).sort());
    for (const slug of LOCAL_FACT_SLUGS) {
      expect(getCityLocalFacts(slug)?.readAt, slug).toBe(CITY_FACTS[slug].readAt);
      expect(getCityLocalFacts(slug)?.vets, slug).toBe(CITY_FACTS[slug].vets);
    }
    expect(getCityLocalFacts("poitiers")).toBeNull();
  });
  it("chaque lieu et chaque nombre se lit dans le guide", () => {
    for (const slug of LOCAL_FACT_SLUGS) {
      const guide = norm(JSON.stringify(CITY_FACTS[slug]));
      for (const { title, text } of getCityLocalFacts(slug)!.facts) {
        for (const place of text.match(PLACES) ?? []) expect(guide, `${slug} : ${place}`).toContain(norm(place));
        for (const n of `${title} ${text}`.match(/\d[\d ,]*\d|\d/g) ?? []) expect(guide, `${slug} : ${n}`).toContain(n);
      }
    }
  });
  it("un lieu dit fermé l'est dans le guide", () => {
    for (const slug of LOCAL_FACT_SLUGS) {
      const facts = getCityLocalFacts(slug)!.facts;
      const open = CITY_FACTS[slug].parks.filter((p) => p.status !== "ferme").map((p) => p.name);
      for (const f of facts.filter((x) => /^Fermé/.test(x.title))) for (const name of open) expect(f.text.includes(name), `${slug} : ${name}`).toBe(false);
      const closed = CITY_FACTS[slug].parks.filter((p) => p.status === "ferme").map((p) => p.name);
      for (const f of facts.filter((x) => /^(Sans laisse|Avec|Libre|En laisse)/.test(x.title))) for (const name of closed) expect(f.text.includes(name), `${slug} : ${name}`).toBe(false);
    }
  });
  it("deux ou trois faits, sans tiret long", () => {
    for (const slug of LOCAL_FACT_SLUGS) {
      const { facts } = getCityLocalFacts(slug)!;
      expect(facts.length, slug).toBeGreaterThanOrEqual(2);
      expect(facts.length, slug).toBeLessThanOrEqual(3);
      expect(JSON.stringify(facts), slug).not.toMatch(/[—–]/);
    }
  });
});
