/** Lot GVIL4 : le générateur écarte les lieux fermés aux chiens et part de la mairie. */
import { describe, expect, it } from "vitest";
import { categorize, compactElements, resolveGuideCenter, type OsmElement } from "../../../supabase/functions/_shared/guide-places/source";

const el = (tags: Record<string, string>): OsmElement => ({ type: "way", id: 1, lat: 43.5, lon: 5.4, tags });

describe("GVIL4, lieux fermés", () => {
  it("écarte un parc interdit aux chiens (parc Vendôme, Aix)", () => {
    expect(categorize(el({ leisure: "park", name: "Parc Vendôme", dog: "no", access: "yes" }))).toBeNull();
  });
  it("écarte un parc privé et un club canin réservé à ses membres, nommé ou non", () => {
    expect(categorize(el({ leisure: "park", name: "Parc du Lycée", access: "private" }))).toBeNull();
    expect(categorize(el({ leisure: "dog_park", name: "Club Canin", access: "customers" }))).toBeNull();
    expect(categorize(el({ leisure: "dog_park", access: "private" }))).toBeNull();
  });
  it("garde un chemin fermé aux voitures mais ouvert à pied, écarte le chemin privé", () => {
    expect(categorize(el({ highway: "track", name: "Chemin des Vignes", access: "no", foot: "yes" }))?.category).toBe("walk_trail");
    expect(categorize(el({ highway: "track", name: "Chemin des Vignes", access: "private" }))).toBeNull();
  });
  it("garde les parcs sans mention, ou ouverts aux chiens en laisse", () => {
    expect(categorize(el({ leisure: "park", name: "Parc Jourdan" }))?.category).toBe("general_park");
    expect(categorize(el({ leisure: "park", name: "Parc", dog: "leashed" }))?.category).toBe("general_park");
  });
  it("ne touche pas aux vétérinaires ni aux animaleries", () => {
    expect(categorize(el({ amenity: "veterinary", name: "Clinique", access: "customers" }))?.category).toBe("vet");
    expect(categorize(el({ shop: "pet", name: "Animalerie", access: "customers" }))?.category).toBe("pet_shop");
  });
  it("la réponse allégée écarte le lieu fermé et garde les mentions d'accès des autres", () => {
    const out = compactElements(
      [
        el({ leisure: "park", name: "Parc fermé", dog: "no" }),
        { ...el({ highway: "track", name: "Chemin des Vignes", access: "no", foot: "yes" }), id: 2 },
      ],
      { lat: 43.5, lon: 5.4 },
    );
    expect(out.map((e) => e.id)).toEqual([2]);
    expect(out[0].tags).toMatchObject({ access: "no", foot: "yes" });
  });
});

describe("GVIL4, centre du guide", () => {
  const ban = { features: [{ geometry: { coordinates: [4.645086, 43.596721] }, properties: { name: "Arles", score: 0.97, citycode: "13004", context: "13, Bouches-du-Rhône, Provence-Alpes-Côte d'Azur" } }] };
  const fetchWith = (town: () => Response) => async (url: string) =>
    url.includes("geo.api.gouv.fr/communes/13004") ? town() : new Response(JSON.stringify(ban), { status: 200 });
  const input = { city: "Arles", postalCode: "13200", country: "FR", hint: null };

  it("prend la mairie, pas le milieu de la commune", async () => {
    const c = await resolveGuideCenter(input, fetchWith(() => new Response(JSON.stringify({ mairie: { type: "Point", coordinates: [4.6274, 43.6768] } }), { status: 200 })));
    expect(c).toMatchObject({ lat: 43.6768, lon: 4.6274, country: "FR" });
  });
  it("garde la réponse de la BAN si la mairie manque ou si le service ne répond pas", async () => {
    for (const town of [() => new Response("{}", { status: 200 }), () => new Response("", { status: 503 }), () => { throw new Error("coupure"); }]) {
      expect(await resolveGuideCenter(input, fetchWith(town as () => Response))).toMatchObject({ lat: 43.596721, lon: 4.645086 });
    }
  });
});
