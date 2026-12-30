import { describe, expect, it, vi } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import {
  PERRON_FAMILIES, activityFromSlug, activitySlug, activityVerb, isNamedActivity, isOutingSlug, monthsAhead, nearTown, readWish, refusalText, signupFor, townPath, wishParam, type NamedActivity,
} from "@/lib/perrons";
import { OUTING_ACTIVITY_LABELS } from "@/lib/outings";
import { sanitizeRedirect } from "@/lib/safeRedirect";
import { readPerronSitemap } from "../../../supabase/functions/_shared/sitemap-data.js";

const read = (p: string) => readFileSync(p, "utf8");
const NAMED = Object.keys(OUTING_ACTIVITY_LABELS).filter((a) => a !== "autre") as NamedActivity[];

describe("PER2 : adresses", () => {
  it("chaque activité a une adresse, une phrase et une famille, une seule fois", () => {
    for (const a of NAMED) {
      expect(isNamedActivity(a)).toBe(true);
      expect(activityFromSlug(activitySlug(a))).toBe(a);
      expect(activityVerb(a).length).toBeGreaterThan(5);
      expect(PERRON_FAMILIES.filter((f) => f.activities.includes(a))).toHaveLength(1);
    }
    expect(activityFromSlug("autre")).toBeNull();
    expect(activityFromSlug("jeux_societe")).toBeNull();
    expect(townPath("lyon", "jeux_societe")).toBe("/sorties/lyon/jeux-societe");
  });
  it("une fiche de sortie et une ville ne se confondent pas, pour toutes les adresses de villes du dépôt", () => {
    expect(isOutingSlug("belote-a-lyon-1a2b3c4d")).toBe(true);
    for (const t of ["lyon", "saint-germain-en-laye", "le-mans", "bourg-en-bresse", "lyon-3e"]) expect(isOutingSlug(t)).toBe(false);
  });
  it("le nom de la ville s'accorde", () => {
    expect([nearTown("Lyon"), nearTown("Annecy"), nearTown("Le Mans"), nearTown("Les Sables-d'Olonne")]).toEqual(["près de Lyon", "près d'Annecy", "près du Mans", "près des Sables-d'Olonne"]);
  });
});

describe("PER2 : mois et envie", () => {
  it("le premier mois garde sept jours devant lui, comme en base", () => {
    expect(monthsAhead("2026-12-30")).toEqual(["2027-01-01", "2027-02-01", "2027-03-01", "2027-04-01"]);
    expect(monthsAhead("2027-01-24")[0]).toBe("2027-01-01");
    expect(monthsAhead("2027-01-25")[0]).toBe("2027-02-01");
  });
  it("l'envie choisie sans compte revient après l'inscription", () => {
    const back = `/sorties/lyon?envie=${wishParam("jeux_societe", "2027-02-01")}`;
    const redirect = new URL(signupFor(back), "https://x.fr").searchParams.get("redirect");
    expect(sanitizeRedirect(redirect)).toBe(back);
    expect(readWish("jeux-societe.2027-02")).toEqual({ activity: "jeux_societe", month: "2027-02-01" });
    for (const bad of [null, "", "autre.2027-02", "belote.2027-13", "belote"]) expect(readWish(bad)).toBeNull();
  });
  it("chaque refus de la base a une phrase", () => {
    const sql = read("scripts/db/a-appliquer/per1.sql");
    for (const r of ["no_place", "too_many", "month", "activity", "place", "child_care", "full", "message"]) {
      expect(sql).toContain(`'${r}'`);
      expect(refusalText(r)).not.toBe(refusalText("inconnu"));
    }
  });
});

describe("PER2 : plan du site et adresses servies", () => {
  it("les pages qui ont vécu entrent au plan du site, une vue absente ne casse rien", async () => {
    vi.spyOn(console, "log").mockImplementation(() => {}); vi.spyOn(console, "warn").mockImplementation(() => {});
    const rows = await readPerronSitemap(async () => [{ town_slug: "lyon", activity: null }, { town_slug: "lyon", activity: "jeux_societe" }]);
    expect(rows.map((r: { loc: string }) => r.loc)).toEqual(["/sorties/lyon", "/sorties/lyon/jeux-societe"]);
    expect(await readPerronSitemap(async () => { throw new Error("absente"); })).toEqual([]);
    expect(read("supabase/functions/sitemap/live.js")).toContain('"perrons"');
  });
  it("les trois adresses passent par l'aiguillage", () => {
    for (const [f, p] of [["index.tsx", "accueil"], ["$slug/index.tsx", "fiche"], ["$slug/$activity/index.tsx", "activite"]]) expect(read(`src/routes/sorties/${f}`)).toContain(`page="${p}"`);
  });
  it("neuf aquarelles et le lavis, légers", () => {
    const files = readdirSync("src/assets/sorties");
    expect(files).toHaveLength(10);
    for (const f of files) expect(readFileSync(`src/assets/sorties/${f}`).byteLength).toBeLessThan(24_000);
  });
});
