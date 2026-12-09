/**
 * Verrou du lot CLE5b1 (09/12/2026) : balades, base et balade préférée du chien.
 * Décisions de Jérémie du 09/12 : aucun tracé, un point de départ ; la balade
 * du chien vit dans l'annonce ; +10 points par logement, +10 à la publication.
 */
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import {
  WALK_DISTANCE_BANDS,
  WALK_DURATIONS,
  WALK_LEASHES,
  WALK_SHAPES,
  EMPTY_DOG_WALK,
  dogWalkErrors,
  visitorWalkSentence,
  walkErrorMessage,
  walkPlaceSubLabel,
  WALK_START_TOO_CLOSE_MESSAGE,
} from "@/lib/walks";

const SQL = readFileSync("drizzle/migrations/0216_cle5b1_balades.sql", "utf8");
const fnBody = (name: string) => {
  const start = SQL.indexOf(`CREATE OR REPLACE FUNCTION public.${name}(`);
  return SQL.slice(start, SQL.indexOf("$function$;", start));
};
const read = (p: string) => readFileSync(p, "utf8");

describe("CLE5b1, base", () => {
  it("listes fermées identiques entre la base et le site", () => {
    expect(SQL).toContain(`duration_min IN (${WALK_DURATIONS.join(", ")})`);
    expect(SQL).toContain(`distance_band IN (${WALK_DISTANCE_BANDS.map((b) => `'${b}'`).join(", ")})`);
    expect(SQL).toContain(`shape IN (${WALK_SHAPES.map((s) => `'${s}'`).join(", ")})`);
    expect(SQL).toContain(`leash IN (${WALK_LEASHES.map((l) => `'${l}'`).join(", ")})`);
  });

  it("aucun tracé : la table porte un point de départ seulement", () => {
    expect(SQL).not.toMatch(/gpx|geometry|polyline|track/i);
    expect(SQL).toContain("start_lat double precision NOT NULL");
  });

  it("écritures par fonctions seulement, une balade du chien par logement", () => {
    expect(SQL).toContain("REVOKE ALL ON public.walks FROM anon, authenticated;");
    expect(SQL).toContain("GRANT SELECT ON public.walks TO authenticated;");
    expect(SQL).not.toMatch(/GRANT (INSERT|UPDATE|DELETE)[^;]*public\.walks/);
    expect(SQL).toContain("walks_une_par_logement ON public.walks (property_id) WHERE kind = 'chien'");
    expect(SQL.indexOf("GRANT ALL ON public.walks TO service_role")).toBeLessThan(SQL.indexOf("ALTER TABLE public.walks ENABLE ROW LEVEL SECURITY"));
  });

  it("départ à 300 m au moins du domicile, propriétaire du logement seul", () => {
    const save = fnBody("walk_save_dog");
    expect(save).toContain("< 0.3");
    expect(save).toContain("WALK_START_TOO_CLOSE");
    expect(save).toContain("pr.user_id = v_user");
    expect(save).toContain("public.walk_clean_text(p_walk->>'body')");
  });

  it("un visiteur ne lit ni le départ, ni le texte, ni la laisse", () => {
    const get = fnBody("get_property_walk");
    const visitor = get.slice(get.indexOf("'viewer', 'visitor'"), get.indexOf("END\n  FROM public.walks"));
    expect(visitor).not.toMatch(/start_label|start_lat|start_lng|body|leash|author_id/);
    expect(get).toContain("s.status::text IN ('published', 'confirmed', 'in_progress', 'completed', 'archived')");
  });

  it("points : balade du chien 10, une fois par logement ; publication par l'équipe seule", () => {
    expect(SQL).toMatch(/VALUES \('balade_du_chien', 'balades', '[^']+', 10, NULL, NULL, false, 'système'\)/);
    expect(fnBody("walk_save_dog")).toContain("keys_award(v_user, 'balade_du_chien', 'properties', p_property");
    const review = fnBody("walk_review");
    expect(review).toContain("public.has_role(auth.uid(), 'admin'::app_role)");
    expect(review).toContain("'balade_publiee', 'walks', v_row.id");
  });

  it("droits des fonctions", () => {
    expect(SQL).toContain("GRANT EXECUTE ON FUNCTION public.get_property_walk(uuid) TO anon, authenticated, service_role;");
    expect(SQL).toContain("REVOKE ALL ON FUNCTION public.walk_save_dog(uuid, jsonb) FROM PUBLIC, anon;");
    expect(SQL).toContain("REVOKE ALL ON FUNCTION public.walk_review(uuid, text, text) FROM PUBLIC, anon;");
  });
});

describe("CLE5b1, règles du site", () => {
  it("formulaire : départ, durée et une phrase obligatoires", () => {
    expect(dogWalkErrors(EMPTY_DOG_WALK)).toEqual(["start", "duration", "body"]);
    expect(
      dogWalkErrors({ ...EMPTY_DOG_WALK, startLabel: "Parc du Vivier", startLat: 45.78, startLng: 4.77, durationMin: 60, body: "Le tour du parc, tranquille." }),
    ).toEqual([]);
  });

  it("phrase du visiteur, sans départ ni texte", () => {
    expect(visitorWalkSentence({ city: "Écully", duration_min: 60, shape: "boucle", water: true, distance_band: "2_4" }))
      .toBe("Une heure de balade à Écully, en boucle, sur 2 à 4 km, avec un point d'eau sur le chemin.");
    expect(visitorWalkSentence({ city: "Lyon", duration_min: 45, shape: null, water: false, distance_band: null }))
      .toBe("Trois quarts d'heure de balade à Lyon.");
  });

  it("refus du départ trop proche : la phrase de la maquette", () => {
    expect(walkErrorMessage({ message: "WALK_START_TOO_CLOSE" })).toBe(WALK_START_TOO_CLOSE_MESSAGE);
    expect(WALK_START_TOO_CLOSE_MESSAGE).toBe("Choisissez un point public un peu plus loin : parking, place, entrée du chemin.");
  });

  it("lieu du guide : nature et distance au centre", () => {
    expect(walkPlaceSubLabel({ category: "walk_trail", detail: "900 m du centre de Écully" })).toBe("Sentier · 900 m du centre");
    expect(walkPlaceSubLabel({ category: "dog_park", detail: null })).toBe("Espace canin");
  });

  it("branchements : création d'annonce et annonce, membre et visiteur", () => {
    const create = read("src/pages/CreateSit.tsx");
    expect(create).toContain('pets.some((p) => p.species === "dog" && p.name)');
    expect(create).toContain("<DogWalkCard");
    expect(read("src/components/sits/PublicSitView.tsx")).toContain("<DogWalkBlock");
    expect(read("src/components/sits/views/SitImmersiveBody.tsx")).toContain("<DogWalkBlock");
    const block = read("src/components/walks/DogWalkBlock.tsx");
    const visitor = block.slice(block.indexOf('walk.viewer === "visitor"'), block.indexOf("const point"));
    expect(visitor).not.toMatch(/start_label|walk\.body|WalkStartMap/);
  });

  it("textes des membres : quartier, points sous le drapeau, ponctuation", () => {
    for (const f of ["src/components/walks/DogWalkCard.tsx", "src/components/walks/DogWalkBlock.tsx", "src/lib/walks.ts"]) {
      const t = read(f);
      expect(t).not.toMatch(/[—–]/);
      expect(t.toLowerCase()).not.toMatch(/voisin/);
    }
    expect(read("src/components/walks/DogWalkCard.tsx")).toContain("{keys.enabled && (");
  });
});
