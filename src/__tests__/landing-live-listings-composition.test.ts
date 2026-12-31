import { describe, expect, it } from "vitest";
import { cleanListingTitle, composeHomeListings, homeNeeds, rankShowcaseGuards, shortNeedTitle, showcaseScore, type OpenNeed } from "@/components/landing/LiveListingsStrip";

type Listing = Parameters<typeof composeHomeListings>[0][number];

const NOW = Date.parse("2026-10-14T00:00:00Z");
const daysAgo = (n: number) => new Date(NOW - n * 24 * 60 * 60 * 1000).toISOString();

const listing = (id: string, distance: number, extra: Partial<Listing> = {}): Listing => ({
  id,
  title: id,
  city: "Lyon",
  date: null,
  endDate: null,
  photo: "https://example.test/photo.jpg",
  href: `/${id}`,
  latitude: null,
  longitude: null,
  distance,
  photoCount: 1,
  createdAt: daysAgo(1),
  country: "FR",
  ownerId: `owner-${id}`,
  ...extra,
});

describe("composition des annonces de la home (lot HOME14 : trois maisons)", () => {
  it("montre trois gardes, jamais plus", () => {
    const guards = Array.from({ length: 7 }, (_, index) => listing(`g${index}`, index));
    expect(composeHomeListings(guards, null, NOW)).toHaveLength(3);
    expect(composeHomeListings(guards.slice(0, 2), null, NOW)).toHaveLength(2);
    expect(composeHomeListings([], null, NOW)).toEqual([]);
  });

  it("une garde sans photo ne passe qu'en complément", () => {
    const sansPhoto = listing("sans-photo", 0, { photo: null, photoCount: 0, createdAt: daysAgo(0) });
    const guards = [sansPhoto, ...Array.from({ length: 3 }, (_, index) => listing(`g${index}`, index, { createdAt: daysAgo(60) }))];
    expect(composeHomeListings(guards, null, NOW).map((l) => l.id)).not.toContain("sans-photo");
    expect(composeHomeListings([sansPhoto, listing("g", 5)], { lat: 45.75, lng: 4.85 }, NOW).map((l) => l.id)).toEqual(["g", "sans-photo"]);
  });

  it("avec une ville saisie, la plus proche d'abord", () => {
    const guards = [listing("loin", 90), listing("proche", 2), listing("moyen", 20), listing("tres-loin", 400)];
    expect(composeHomeListings(guards, { lat: 45.75, lng: 4.85 }, NOW).map((l) => l.id)).toEqual(["proche", "moyen", "loin"]);
  });

  it("montre trois coups de main que l'on peut encore donner (lot HOME17)", () => {
    const need = (id: string, date_needed: string | null, latitude = 44, longitude = 1): OpenNeed => ({ id, slug: null, title: `Aide ${id}`, description: null, city: "MOISSAC", postal_code: null, date_needed, latitude, longitude });
    const rows = [need("passe", "2026-12-26"), need("mai", "2027-05-17"), need("libre", null), need("jour", "2026-12-31"), need("proche", null, 45.76, 4.86)];
    expect(homeNeeds(rows, null, "2026-12-31").map((n) => n.id)).toEqual(["mai", "libre", "jour"]);
    expect(homeNeeds(rows, null, "2026-12-31")[0]).toMatchObject({ place: "Moissac, en mai", href: "/petites-missions/mai" });
    expect(homeNeeds(rows, { lat: 45.75, lng: 4.85 }, "2026-12-31")[0]).toMatchObject({ id: "proche", place: "Moissac, 1 km" });
  });

  it("raccourcit un titre de coup de main sans le réécrire", () => {
    expect(shortNeedTitle("Passer nourrir mon chat")).toBe("Passer nourrir mon chat");
    expect(shortNeedTitle("Cherche un coup de main pour rempoter deux monsteras avec les conseils pour qu’elles ne meurent pas")).toBe("Rempoter deux monsteras avec les conseils…");
    expect(shortNeedTitle("Bonjour j aimerias apprendre a coudre a la main et a la machine")).toBe("Apprendre a coudre a la main…");
  });
});

describe("vitrine nationale de la home", () => {
  it("place une garde récente avec photos avant une garde récente sans photo", () => {
    const ranked = rankShowcaseGuards([
      listing("sans-photo", 0, { photo: null, photoCount: 0, createdAt: daysAgo(0) }),
      listing("belles-photos", 0, { photoCount: 6, createdAt: daysAgo(2) }),
    ], NOW);
    expect(ranked.map((l) => l.id)).toEqual(["belles-photos", "sans-photo"]);
  });

  it("préfère une annonce récente à une annonce ancienne à photos égales", () => {
    const ranked = rankShowcaseGuards([
      listing("ancienne", 0, { photoCount: 4, createdAt: daysAgo(60) }),
      listing("recente", 0, { photoCount: 4, createdAt: daysAgo(3) }),
    ], NOW);
    expect(ranked[0].id).toBe("recente");
  });

  it("lot VIT4 : une destination lointaine départage deux gardes à score égal, sans passer devant une garde mieux notée", () => {
    const ranked = rankShowcaseGuards([
      listing("lyon", 0, { photoCount: 3, createdAt: daysAgo(1) }),
      listing("quebec", 0, { photoCount: 4, createdAt: daysAgo(4), country: "CA" }),
      listing("tahiti", 0, { photoCount: 2, createdAt: daysAgo(12), country: "PF" }),
    ], NOW);
    expect(ranked.map((l) => l.id)).toEqual(["quebec", "lyon", "tahiti"]);
  });

  it("ne montre qu'une annonce par membre", () => {
    const ranked = rankShowcaseGuards([
      listing("aiko-1", 0, { ownerId: "o1", photoCount: 6, createdAt: daysAgo(1) }),
      listing("aiko-2", 0, { ownerId: "o1", photoCount: 6, createdAt: daysAgo(1) }),
      listing("autre", 0, { ownerId: "o2", photoCount: 3, createdAt: daysAgo(2) }),
    ], NOW);
    expect(ranked.map((l) => l.id)).toEqual(["aiko-1", "autre"]);
  });

  it("score (lot VIT4) : photo de couverture, photos et fraîcheur, la destination hors du score", () => {
    expect(showcaseScore(listing("a", 0, { photoCount: 0, photo: null, createdAt: daysAgo(90) }), NOW)).toBe(1);
    expect(showcaseScore(listing("b", 0, { photoCount: 5, createdAt: daysAgo(3), country: "PF" }), NOW)).toBe(5);
    expect(showcaseScore(listing("c", 0, { photoCount: 5, createdAt: daysAgo(3), coverScore: 84 }), NOW)).toBe(7);
  });
});

describe("vitrine de la home, lot VIT1", () => {
  it("à score égal, l'annonce la mieux illustrée passe devant la plus récente", () => {
    const ranked = rankShowcaseGuards([
      listing("trois-photos-recente", 0, { photoCount: 3, createdAt: daysAgo(1) }),
      listing("douze-photos", 0, { photoCount: 12, createdAt: daysAgo(10) }),
    ], NOW);
    expect(ranked[0].id).toBe("douze-photos");
  });

  it("l'outre-mer rangé sous le pays FR (Papeete, 987) départage à score égal (lot VIT4)", () => {
    const base = { photoCount: 1, createdAt: daysAgo(3) };
    const papeete = listing("papeete", 0, { ...base, departementCode: "987" });
    const lyon = listing("lyon", 0, { ...base, departementCode: "69" });
    expect(showcaseScore(papeete, NOW)).toBe(showcaseScore(lyon, NOW));
    expect(rankShowcaseGuards([lyon, papeete], NOW).map((l) => l.id)).toEqual(["papeete", "lyon"]);
  });

  it("retire les émojis du titre affiché", () => {
    expect(cleanListingTitle("Un Noël magique 🎄✨ au Québec")).toBe("Un Noël magique au Québec");
  });

  it("place l'annonce épinglée par un admin en première carte (lot VIT2)", () => {
    const ranked = rankShowcaseGuards([
      listing("belle", 0, { photoCount: 12, createdAt: daysAgo(1), country: "CA" }),
      listing("epinglee", 0, { photoCount: 1, createdAt: daysAgo(40), featured: true }),
    ], NOW);
    expect(ranked[0].id).toBe("epinglee");
  });
});
