/**
 * Verrou du lot CLE5a (09/12/2026) : activité facultative d'une sortie, liste
 * fermée identique dans le site et dans la base.
 */
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import {
  EMPTY_OUTING_DRAFT,
  OUTING_ACTIVITIES_BY_CATEGORY,
  OUTING_ACTIVITY_LABELS,
  OUTING_CATEGORIES,
  activitiesForCategory,
  outingDraftErrors,
  outingInsertFromDraft,
  outingTagLabel,
  type OutingDraft,
} from "@/lib/outings";

const SQL = readFileSync("drizzle/migrations/0214_cle5a_activite_sorties.sql", "utf8");
const future = new Date(Date.now() + 7 * 86400000);
const pad = (n: number) => String(n).padStart(2, "0");
const base: OutingDraft = {
  ...EMPTY_OUTING_DRAFT,
  title: "Randonnée au mont Thou",
  category: "velo",
  date: `${future.getFullYear()}-${pad(future.getMonth() + 1)}-${pad(future.getDate())}`,
  time: "09:30",
  placeKind: "public",
  placeLabel: "Parking du Mont Thou",
  city: "Saint-Cyr-au-Mont-d'Or",
};

describe("CLE5a, activité d'une sortie", () => {
  it("la liste fermée du site est celle de la base", () => {
    const sqlList = [...SQL.slice(SQL.indexOf("activity = ANY (ARRAY["), SQL.indexOf("])")).matchAll(/'([a-z_]+)'/g)].map((m) => m[1]).sort();
    expect(sqlList).toEqual(Object.keys(OUTING_ACTIVITY_LABELS).sort());
  });

  it("chaque catégorie propose ses activités, plus « autre »", () => {
    for (const c of OUTING_CATEGORIES) {
      const list = activitiesForCategory(c.value);
      expect(list[list.length - 1]).toBe("autre");
      for (const a of OUTING_ACTIVITIES_BY_CATEGORY[c.value]) expect(OUTING_ACTIVITY_LABELS[a]).toBeTruthy();
    }
    expect(activitiesForCategory("velo")).toContain("randonnee");
    expect(activitiesForCategory("jeux")).toContain("belote");
    expect(activitiesForCategory("")).toEqual([]);
  });

  it("une sortie sans activité se publie comme avant", () => {
    expect(outingDraftErrors(base)).toEqual({});
    const row = outingInsertFromDraft(base, "u1");
    expect(row.activity).toBeNull();
    expect(row.activity_note).toBeNull();
  });

  it("une activité hors de la catégorie n'est pas enregistrée", () => {
    expect(outingInsertFromDraft({ ...base, category: "jeux", activity: "randonnee" }, "u1").activity).toBeNull();
    expect(outingInsertFromDraft({ ...base, activity: "randonnee" }, "u1").activity).toBe("randonnee");
  });

  it("« autre » demande quelques mots, 40 au plus", () => {
    expect(outingDraftErrors({ ...base, activity: "autre", activityNote: "" }).activity).toBeTruthy();
    expect(outingDraftErrors({ ...base, activity: "autre", activityNote: "x".repeat(41) }).activity).toBeTruthy();
    const row = outingInsertFromDraft({ ...base, category: "autre", activity: "autre", activityNote: "  Cueillette   de champignons " }, "u1");
    expect(row.activity).toBe("autre");
    expect(row.activity_note).toBe("Cueillette de champignons");
  });

  it("étiquette : « Sport · Randonnée », ou la catégorie seule", () => {
    expect(outingTagLabel({ category: "velo", activity: "randonnee" })).toBe("Sport · Randonnée");
    expect(outingTagLabel({ category: "jeux", activity: null })).toBe("Jeux");
    expect(outingTagLabel({ category: "autre", activity: "autre", activity_note: "Kermesse" })).toBe("Autre · Kermesse");
    expect(outingTagLabel({ category: "jardin", activity: "jardinage" })).toBe("Jardin et potager · Jardinage");
  });

  it("migration : colonnes, vue publique en lecture seule, aucune catégorie ajoutée", () => {
    expect(SQL).toContain("ADD COLUMN IF NOT EXISTS activity text");
    expect(SQL).toContain("REVOKE INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON public.public_outings FROM anon, authenticated;");
    expect(SQL).not.toMatch(/outings_category/);
    expect(SQL).toMatch(/o\.activity,\s+o\.activity_note\s+FROM public\.outings o/);
  });
});
