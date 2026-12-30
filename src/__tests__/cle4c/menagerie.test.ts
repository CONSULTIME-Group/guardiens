/**
 * Lots CLE4b et CLE4c (09/12/2026) : page Récompenses et ménagerie.
 * Verrou : textes de la ménagerie, migration 0217 (relevé au début de la
 * garde, vue publique en lecture seule, droits), branchements du site.
 */
import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { groupStamps,
  menagerieProfileLine,
  ownerPendantLine,
  recordLines,
  sinceLabel,
  speciesChips,
  teamLine,
  type SitterMenagerie,
} from "@/lib/keysMenagerie";
import { buildUserMenuEntries, type UserMenuItem } from "@/lib/userMenuModel";
import { legacyAppSource } from "@/test/legacyAppSource";

const read = (p: string) => readFileSync(p, "utf8");
const sql = read("drizzle/migrations/0217_cle4c_menagerie.sql");

const sitter: SitterMenagerie = {
  animals: 14,
  by_species: { dog: 8, cat: 4, farm_animal: 2 },
  breeds: 5,
  days: 63,
  gardes: 6,
  communes: 4,
  since: "2026-03-02",
  longest: { days: 19, city: "ÉCULLY", names: ["Moka", "Rio"] },
  tribe: { count: 4, city: "Tassin-la-Demi-Lune", by_species: { dog: 2, cat: 1, farm_animal: 1 } },
  first: { date: "2026-03-02", city: "Lyon", pet: { name: "Ulysse", species: "dog", breed: "Berger australien" } },
};

describe("textes de la ménagerie", () => {
  it("ligne du profil public", () => {
    expect(menagerieProfileLine(14, 5)).toBe("14 animaux gardés · 5 races");
    expect(menagerieProfileLine(1, 1)).toBe("1 animal gardé · 1 race");
    expect(menagerieProfileLine(3, 0)).toBe("3 animaux gardés");
    expect(menagerieProfileLine(0, 0)).toBeNull();
  });

  it("pastilles par espèce, les plus nombreuses d'abord", () => {
    expect(speciesChips(sitter.by_species).map((c) => `${c.label} ${c.count}`)).toEqual(["Chiens 8", "Chats 4", "Animaux de ferme 2"]);
    // Lot CLE16 : un seul animal se dit au singulier.
    expect(speciesChips({ dog: 1, cat: 1 }).map((c) => `${c.count} ${c.label.toLowerCase()}`)).toEqual(["1 chat", "1 chien"]);
  });

  it("phrase « team », seulement avec chiens et chats", () => {
    expect(teamLine({ dog: 8, cat: 4 })).toBe("Huit chiens pour quatre chats : vous êtes plutôt team chiens.");
    expect(teamLine({ dog: 1, cat: 3 })).toBe("Un chien pour trois chats : vous êtes plutôt team chats.");
    expect(teamLine({ dog: 2, cat: 2 })).toMatch(/égalité/);
    expect(teamLine({ dog: 3 })).toBeNull();
  });

  it("records et date de départ", () => {
    const today = new Date("2026-12-09T12:00:00Z");
    expect(sinceLabel("2026-03-02", today)).toBe("depuis mars");
    expect(sinceLabel("2025-11-20", today)).toBe("depuis novembre 2025");
    const lines = recordLines(sitter, today);
    expect(lines.map((l) => l.key)).toEqual(["longest", "tribe", "first"]);
    expect(lines[0].text).toBe("19 jours à Écully, avec Moka et Rio.");
    expect(lines[1].text).toBe("4 animaux d'un coup à Tassin-la-Demi-Lune, deux chiens, un chat et un animal de ferme.");
    expect(lines[2].text).toBe("Ulysse (berger australien), en mars.");
  });

  it("une seule garde : pas de record « la plus longue »", () => {
    expect(recordLines({ ...sitter, gardes: 1 }).some((l) => l.key === "longest")).toBe(false);
  });

  it("pendentif du propriétaire", () => {
    expect(ownerPendantLine({ name: "Rio", species: "dog", sitters: 3, days: 47, gardes: 3 })).toBe("Rio a eu 3 gardiens et 47 jours de garde.");
    expect(ownerPendantLine({ name: "Pixel", species: "cat", sitters: 1, days: 1, gardes: 1 })).toBe("Pixel a eu 1 gardien et 1 jour de garde.");
    expect(ownerPendantLine({ name: null, species: "cat", sitters: 1, days: 3, gardes: 1 })).toBeNull();
  });

  it("aucun tiret cadratin ni demi-cadratin dans les textes", () => {
    for (const f of ["src/lib/keysMenagerie.ts", "src/pages/Recompenses.tsx", "src/components/keys/RewardsSettingRows.tsx"]) {
      expect(read(f)).not.toMatch(/[–—]/);
    }
  });
});

describe("timbres regroupés par région", () => {
  it("régions les plus fournies d'abord", () => {
    const g = groupStamps([
      { commune: "Brest", region: "bretagne", lat: null, lng: null, new: false },
      { commune: "Rennes", region: "bretagne", lat: null, lng: null, new: false },
      { commune: "Nantes", region: "pays_de_la_loire", lat: null, lng: null, new: false },
    ]);
    expect(g[0]).toEqual({ region: "bretagne", label: "Bretagne", communes: ["Brest", "Rennes"] });
    expect(g[1].label).toBe("Pays de la Loire");
  });

  it("une aquarelle par carte et par région de keys_region", () => {
    const m0215 = read("drizzle/migrations/0215_cle4a_cartes_timbres.sql");
    const codes = [...m0215.matchAll(/^\s*\('([a-z_]+)',\s+'(garder|recevoir|entraider|sortir|partager|constance)'/gm)].map((x) => x[1]);
    expect(codes.length).toBe(27);
    for (const c of codes) expect(existsSync(`public/cles/cartes/${c}.webp`), c).toBe(true);
    const regions = [...m0215.matchAll(/THEN '([a-z_]+)'/g)].map((x) => x[1]).filter((r) => r !== "inconnue");
    expect(new Set(regions).size).toBe(14);
    for (const r of regions) expect(existsSync(`public/cles/timbres/${r}.webp`), r).toBe(true);
  });
});

describe("migration 0217", () => {
  it("porte son repère et relève au début ou à la fin de la garde, premier relevé gagnant", () => {
    expect(sql).toContain("cle4c_menagerie");
    expect(sql).toMatch(/AFTER UPDATE OF status ON public\.sits/);
    expect(sql).toMatch(/IN \('in_progress', 'completed'\)/);
    expect(sql).toMatch(/ON CONFLICT \(sit_id, pet_id\) DO NOTHING/);
  });

  it("droits : table fermée aux membres, droits du service avant la RLS", () => {
    expect(sql.indexOf("GRANT ALL ON public.sit_pet_snapshots TO service_role")).toBeLessThan(sql.indexOf("ENABLE ROW LEVEL SECURITY"));
    expect(sql).toContain("REVOKE ALL ON public.sit_pet_snapshots FROM anon, authenticated");
  });

  it("vue publique en lecture seule, animaux et races seulement, réglage et visibilité", () => {
    expect(sql).toContain("REVOKE INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON public.member_menagerie_public FROM anon, authenticated;");
    expect(sql).toMatch(/SELECT x\.user_id, x\.animals, x\.breeds\s/);
    expect(sql).toContain("coalesce(ks.show_menagerie, true)");
    expect(sql).toContain("public.profile_visible_to_viewer(x.user_id, np.profile_visibility)");
    expect(sql).toContain("public.keys_rewards_open_for(auth.uid())");
  });

  it("keys_my_menagerie réservée aux membres connectés", () => {
    expect(sql).toContain("REVOKE ALL ON FUNCTION public.keys_my_menagerie() FROM PUBLIC, anon;");
    expect(sql).toContain("GRANT EXECUTE ON FUNCTION public.keys_my_menagerie() TO authenticated;");
  });
});

describe("branchements du site", () => {
  it("menu : « Mes récompenses » seulement drapeau ouvert", () => {
    const base = { profileTo: "/profile", publicTo: "/gardiens/u1", isSitterView: false, isAdmin: false };
    const items = (k: boolean) => buildUserMenuEntries({ ...base, keysEnabled: k }).filter((e): e is UserMenuItem => e !== "separator");
    expect(items(true).find((e) => e.key === "rewards")?.to).toBe("/recompenses");
    expect(items(false).some((e) => e.key === "rewards")).toBe(false);
  });

  it("route, profil public et réglages", () => {
    expect(legacyAppSource()).toContain('<Route path="/recompenses" element={<Recompenses />} />');
    const profile = read("src/pages/PublicSitterProfile.tsx");
    expect(profile).toContain("menagerie={isSitterFacet ? publicMenagerie : null}");
    expect(read("src/components/profile/ProfileHero.tsx")).toContain('data-testid="hero-menagerie"');
    expect(read("src/pages/Settings.tsx")).toContain("<RewardsSettingRows />");
  });
});
