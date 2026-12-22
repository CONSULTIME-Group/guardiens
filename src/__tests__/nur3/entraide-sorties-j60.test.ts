/**
 * Lot NUR3 (30/11/2026) : séquence « Entraide et sorties » (J+21, J+35) et
 * second email de la réactivation (J+60). Maquette Claude Design « Emails
 * Guardiens : entraide, sorties et relance J+60, avant / après », « ok go » de
 * Jérémie.
 */
import { describe, it, expect } from "vitest";
import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import {
  selectNearbyMissions,
  selectNearbyOuting,
  missionDates,
  outingWhen,
  type MissionRow,
  type OutingRow,
} from "../../../supabase/functions/_shared/local-discovery";
import { transactionalSender } from "../../../supabase/functions/_shared/sender-address";
import { sequencePriority } from "../../../supabase/functions/_shared/nurturing-rules";

const read = (p: string) => readFileSync(resolve(process.cwd(), p), "utf8");
const FN = "supabase/functions";
const TPL = `${FN}/_shared/transactional-email-templates`;
const NEW_TEMPLATES = ["discover-entraide", "discover-sorties", "reactivation-d60"];

// Lyon, place Bellecour.
const LYON = { id: "me", latitude: 45.7578, longitude: 4.832 };
const NOW = new Date("2026-11-30T09:00:00Z");

const mission = (over: Partial<MissionRow>): MissionRow => ({
  id: "m1", user_id: "u1", title: "Arroser le potager", description: "Deux semaines",
  category: "garden", mission_type: "besoin", status: "open", city: "villeurbanne",
  latitude: 45.7719, longitude: 4.8902, date_needed: "2026-12-12", end_date: "2026-12-19",
  hidden_at: null, moderation_hidden_at: null, author_first_name: "MARIE", ...over,
});

const outing = (over: Partial<OutingRow>): OutingRow => ({
  id: "o1", slug: "belote-lyon-4e", title: "Belote", city: "Lyon 4e",
  latitude: 45.7787, longitude: 4.8273, starts_at: "2026-12-05T14:00:00Z", status: "open",
  hidden_at: null, cancelled_at: null, capacity: 6, taken: 3, organizer_first_name: "Paul", ...over,
});

/** Texte d'un gabarit hors commentaires, pour les règles éditoriales. */
function visibleText(src: string): string {
  return src
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .split("\n")
    .filter((l) => !l.trim().startsWith("//"))
    .join("\n");
}

describe("coups de main près du membre", () => {
  it("garde les besoins ouverts à moins de 30 km, du plus proche au plus loin, deux au plus", () => {
    const rows = [
      mission({ id: "near", latitude: 45.7719, longitude: 4.8902 }),
      mission({ id: "mid", latitude: 45.83, longitude: 4.83 }),
      mission({ id: "third", latitude: 45.86, longitude: 4.83 }),
      mission({ id: "far", city: "grenoble", latitude: 45.1885, longitude: 5.7245 }),
    ];
    const out = selectNearbyMissions(rows, LYON, { now: NOW });
    expect(out.map((m) => m.id)).toEqual(["near", "mid"]);
    expect(out[0]).toMatchObject({ firstName: "Marie", city: "Villeurbanne", dates: "Du 12 au 19 décembre" });
    expect(out[0].url).toBe("https://guardiens.fr/petites-missions/near?utm_source=email&utm_medium=nurturing&utm_campaign=entraide_sorties");
  });

  it("écarte ses propres besoins, les projets, les masqués, les passés et les besoins sensibles", () => {
    const rows = [
      mission({ id: "own", user_id: "me" }),
      mission({ id: "projet", category: "projet" }),
      mission({ id: "offre", mission_type: "offre" }),
      mission({ id: "hidden", hidden_at: "2026-11-01T00:00:00Z" }),
      mission({ id: "moderated", moderation_hidden_at: "2026-11-01T00:00:00Z" }),
      mission({ id: "ended", date_needed: "2026-11-01", end_date: "2026-11-10" }),
      mission({ id: "sensible", title: "Aide pour le ménage, je viens de perdre mon mari" }),
      mission({ id: "closed", status: "completed" }),
    ];
    expect(selectNearbyMissions(rows, LYON, { now: NOW })).toEqual([]);
  });

  it("un membre sans position reçoit la variante sans carte", () => {
    expect(selectNearbyMissions([mission({})], { id: "x", latitude: null, longitude: null }, { now: NOW })).toEqual([]);
  });

  it("dates lisibles, jour de Paris", () => {
    expect(missionDates("2026-12-12", "2026-12-12")).toBe("Le 12 décembre");
    expect(missionDates("2026-12-28", "2027-01-03")).toBe("Du 28 décembre au 3 janvier");
    expect(missionDates(null, null)).toBeNull();
  });
});

describe("sortie la plus proche", () => {
  it("rend la plus proche à moins de 30 km, avec les places restantes", () => {
    const rows = [
      outing({ id: "loin", slug: "balade-grenoble", latitude: 45.1885, longitude: 5.7245 }),
      outing({ id: "proche" }),
    ];
    const o = selectNearbyOuting(rows, LYON, { now: NOW });
    expect(o).toMatchObject({ id: "proche", placesLeft: 3, organizerFirstName: "Paul" });
    expect(o?.url).toBe("https://guardiens.fr/sorties/belote-lyon-4e?utm_source=email&utm_medium=nurturing&utm_campaign=entraide_sorties");
    expect(o?.when).toBe("Samedi 5 décembre, 15 h");
  });

  it("écarte une sortie complète, passée, annulée ou masquée", () => {
    const rows = [
      outing({ id: "full", taken: 6 }),
      outing({ id: "past", starts_at: "2026-11-20T14:00:00Z" }),
      outing({ id: "cancelled", status: "cancelled" }),
      outing({ id: "hidden", hidden_at: "2026-11-01T00:00:00Z" }),
    ];
    expect(selectNearbyOuting(rows, LYON, { now: NOW })).toBeNull();
  });

  it("les places prises comptent les places réservées par l'organisateur", () => {
    const src = read(`${FN}/_shared/local-discovery.ts`);
    expect(src).toContain("taken: (num(r.reserved) ?? 1) + (taken.get(r.id) ?? 0)");
  });

  it("heure de Paris, minutes affichées quand elles existent", () => {
    expect(outingWhen("2026-12-05T18:30:00Z")).toBe("Samedi 5 décembre, 19 h 30");
    expect(outingWhen(null)).toBeNull();
  });
});

describe("gabarits", () => {
  it("les trois gabarits existent, sont déclarés et classés en emails produit", () => {
    const registry = read(`${TPL}/registry.ts`);
    const categories = read(`${FN}/_shared/email-categories.ts`);
    for (const t of NEW_TEMPLATES) {
      expect(existsSync(resolve(process.cwd(), `${TPL}/${t}.tsx`)), t).toBe(true);
      expect(registry, t).toContain(`'${t}':`);
      expect(categories, t).toContain(`'${t}',`);
    }
  });

  it("ils partent au nom des fondateurs, réponse vers contact@guardiens.fr", () => {
    for (const t of NEW_TEMPLATES) {
      const s = transactionalSender(t, "Guardiens", "notify.guardiens.fr");
      expect(s.from, t).toContain("Elisa et Jérémie, Guardiens");
      expect(s.reply_to, t).toBe("contact@guardiens.fr");
    }
  });

  it("textes validés de la maquette", () => {
    const entraide = read(`${TPL}/discover-entraide.tsx`);
    expect(entraide).toContain("Un coup de main, près de chez vous");
    expect(entraide).toContain("cherche un coup de main à");
    expect(entraide).toContain("C'est gratuit entre membres, et la rencontre se décide entre vous.");
    expect(entraide).toContain("Votre demande part aux membres prêts à aider autour de chez vous.");
    expect(entraide).toContain("/petites-missions/creer?");
    expect(entraide).toContain("Je préfère proposer mon aide");

    const sorties = read(`${TPL}/discover-sorties.tsx`);
    expect(sorties).toContain("Une partie de cartes, une balade, un café");
    expect(sorties).toContain("Et si la première sortie du coin venait de vous ?");
    expect(sorties).toContain("Près de chez vous, la première sortie vous attend");
    expect(sorties).toContain("/sorties/proposer?");
    expect(sorties).toContain("/ressources?univers=jeux");

    const d60 = read(`${TPL}/reactivation-d60.tsx`);
    expect(d60).toContain("Une question pour vous");
    // Lot REL4 (22/12/2026) : mise en lettre, phrases communes dans rel4-copy.ts.
    expect(read("supabase/functions/_shared/rel4-copy.ts")).toContain("Envie de faire une pause ? Votre compte reste ouvert, à retrouver quand vous le souhaitez.");
    expect(d60).toContain("{PAUSE_LINE}");
    expect(d60).toContain("Qu'est-ce qui vous ferait revenir&nbsp;?");
    expect(d60).toContain("Préparer ma prochaine annonce");
    expect(d60).toContain("En ce moment sur Guardiens");
  });

  it("règles éditoriales : sans tiret long, sans « voisin », sans tournure négative, sans durée de gratuité", () => {
    for (const t of NEW_TEMPLATES) {
      const text = visibleText(read(`${TPL}/${t}.tsx`));
      expect(text, t).not.toMatch(/[–—]/);
      expect(text, t).not.toMatch(/voisin/i);
      expect(text, t).not.toMatch(/\bne\s+\S+\s+(pas|jamais|plus|rien)\b|\bn'\S+\s+(pas|jamais|plus|rien)\b/i);
      expect(text, t).not.toMatch(/\b(aucun|aucune|jamais)\b/i);
      expect(text, t).not.toMatch(/gratuit (jusqu|pendant)/i);
    }
  });

  it("la garde d'enfants reste hors des exemples d'entraide", () => {
    expect(visibleText(read(`${TPL}/discover-entraide.tsx`))).not.toMatch(/enfant|baby/i);
  });

  it("bandeau de l'entraide servi depuis le site", () => {
    expect(existsSync(resolve(process.cwd(), "public/email/entraide-jardin-bandeau.jpg"))).toBe(true);
    expect(read(`${TPL}/discover-entraide.tsx`)).toContain("/email/entraide-jardin-bandeau.jpg");
  });
});

describe("moteur et séquence", () => {
  const ej = read(`${FN}/evaluate-journeys/index.ts`);

  it("la sortie de séquence lit coups de main et sorties, et lève sur une lecture en échec", () => {
    const block = ej.slice(ej.indexOf("case 'has_local_activity'"), ej.indexOf("case 'has_guard_activity'"));
    for (const table of ["small_missions", "small_mission_responses", "outings", "outing_attendees"]) {
      expect(block, table).toContain(`from('${table}')`);
    }
    expect(block).toContain("throw new Error");
  });

  it("le J+60 reçoit les mêmes données que le J+30", () => {
    expect(ej).toContain("const REACTIVATION_TEMPLATES = new Set(['reactivation-d30', 'reactivation-d60'])");
    expect(ej).toContain("REACTIVATION_TEMPLATES.has(template) && !isOwnerRecipient");
    expect(ej).toContain("REACTIVATION_TEMPLATES.has(template)) && isOwnerRecipient");
  });

  it("les cartes locales partent dans le corps de l'email", () => {
    expect(ej).toContain("nearbyMissions: missions ? selectNearbyMissions(missions, memberPoint, { limit: 2 }) : []");
    expect(ej).toContain("nearbyOuting: outings ? selectNearbyOuting(outings, memberPoint) : null");
    expect(ej).toContain("...localData,");
  });

  it("priorité égale à l'ancienne découverte de l'entraide, après l'accueil", () => {
    expect(sequencePriority("entraide-sorties")).toBe(60);
    expect(sequencePriority("entraide-sorties")).toBeGreaterThan(sequencePriority("onboarding-sitter"));
  });

  it("migration 0193 : séquence, deux étapes, ancienne découverte arrêtée, J+60 à l'étape 2", () => {
    const sql = read("drizzle/migrations/0193_nur3_entraide_sorties_j60.sql");
    expect(sql).toContain("nur3_entraide_sorties_j60");
    expect(sql).toContain(`'{"type": "signup", "min_age_days": 21, "max_age_days": 35, "window_days": 14}'::jsonb`);
    expect(sql).toContain("(VALUES (1, 504, 'discover-entraide'), (2, 840, 'discover-sorties'))");
    expect(sql).toContain(`'{"type": "has_local_activity"}'::jsonb`);
    expect(sql).toMatch(/SET active = false\s+WHERE key = 'discover-mutual-aid';/);
    expect(sql).toMatch(/SET template_name = 'reactivation-d60'[\s\S]*s\.key = 'reactivation-d30'\s+AND st\.step_order = 2;/);
    const contracts = read("scripts/db/production-contracts.json");
    expect(contracts).toContain("0193_nur3_entraide_sorties_j60.sql");
  });

  it("la page Nurturing nomme la séquence et les gabarits", () => {
    const page = read("src/pages/admin/AdminNurturing.tsx");
    expect(page).toContain('"entraide-sorties": "Entraide et sorties"');
    expect(page).toContain('"reactivation-d60":');
    expect(page).toContain('"discover-entraide":');
    expect(page).toContain('"discover-sorties":');
  });
});
