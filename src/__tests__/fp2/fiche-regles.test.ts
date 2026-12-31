import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import * as R from "@/lib/fiche/regles";

const read = (p: string) => readFileSync(p, "utf8");
const base = { own: false, signedIn: true, viewerRole: "sitter" as const, sits: false, owns: true, helps: false, openSitId: null };

describe("FP2, la page d'une personne", () => {
  it("dit où et avec qui la personne vit", () => {
    expect(R.livesLine("Longvic", "Côte-d'Or", ["Vaïana", "Blossom", "Georges"])).toBe("Vit à Longvic, Côte-d'Or, avec\u00a0Vaïana, Blossom et Georges");
    expect(R.livesLine("Paris", "Paris", [])).toBe("Vit à Paris");
    expect(R.livesLine("Nice", null, ["A", "B", "C", "D"])).toBe("Vit à Nice, avec\u00a0A, B et 2 autres animaux");
    expect(R.livesLine(null, null, [])).toBe("");
  });

  it("écrit par la voie que la base accepte", () => {
    expect(R.contactPlan({ ...base, own: true }).kind).toBe("own");
    expect(R.contactPlan({ ...base, signedIn: false }).kind).toBe("signup");
    expect(R.contactPlan({ ...base, openSitId: "s1" })).toEqual({ kind: "sit", sitId: "s1" });
    // Lot ECH1 : un visiteur est mené à l'annonce, sauf vers un membre qui garde aussi.
    expect(R.contactPlan({ ...base, signedIn: false, viewerRole: null, openSitId: "s1" }).kind).toBe("sit");
    expect(R.contactPlan({ ...base, signedIn: false, viewerRole: null, sits: true, openSitId: "s1" }).kind).toBe("signup");
    expect(R.contactPlan({ ...base, helps: true }).kind).toBe("help");
    expect(R.contactPlan({ ...base, sits: true }).kind).toBe("become_owner");
    expect(R.contactPlan(base).kind).toBe("pitch");
    expect(R.contactPlan({ ...base, viewerRole: "owner", sits: true }).kind).toBe("sitter");
    expect(R.contactPlan({ ...base, viewerRole: "owner" }).kind).toBe("become_sitter");
    // Lot ECH1, suite : même porte pour un membre resté dans son espace propriétaire.
    expect(R.contactPlan({ ...base, viewerRole: "owner", helps: true, openSitId: "s1" }).kind).toBe("sit");
  });

  it("ne propose aucune question qui ne pourrait pas partir", () => {
    expect(R.canAsk({ kind: "pitch" })).toBe(false);
    expect(R.canAsk({ kind: "become_owner" })).toBe(false);
    expect(R.canAsk({ kind: "sit", sitId: "x" })).toBe(false);
  });

  it("tire les questions de ce que la personne a écrit, trois au plus", () => {
    const q = R.firstQuestions({ firstName: "Muriel", petNames: ["Kily", "Zebulon"], sits: false, owns: true, walks: false, experienced: false, readerIsSitter: false });
    expect(q.map((x) => x.label)).toEqual(["Quelles sont les habitudes de Kily et Zebulon ?", "À quoi ressemble une journée chez vous ?", "J'ai une autre question"]);
    const s = R.firstQuestions({ firstName: "Eric", petNames: [], sits: true, owns: false, walks: true, experienced: true, readerIsSitter: true });
    expect(s).toHaveLength(4);
    expect(s.some((x) => x.key === "libre")).toBe(false);
  });

  it("un prénom absent ou très long ne casse aucune phrase", () => {
    expect([R.isLongName("Martinemartine"), R.isLongName("Jean-Christophe"), R.isLongName("Géraldine")]).toEqual([true, true, false]);
    expect(R.questionDraft(R.NO_NAME, { key: "autre", label: "" })).toBe("Bonjour,\n\n");
    expect(R.questionDraft("Laura", { key: "libre", label: "Seriez-vous libre ?" })).toBe("Bonjour Laura,\n\nSeriez-vous libre ?\n\n");
  });

  it("une seule place « En ce moment », la candidature d'abord", () => {
    expect(R.pickNow({ application: true, sit: true, outing: true })).toBe("application");
    expect(R.pickNow({ application: false, sit: true, outing: true })).toBe("sit");
    expect(R.pickNow({ application: false, sit: false, outing: true })).toBe("outing");
    expect(R.pickNow({ application: false, sit: false, outing: false })).toBeNull();
  });

  it("ne montre jamais une réponse écrite d'office par la base", () => {
    expect(R.declaredMobility("min_notice", "asap")).toBe("");
    expect(R.declaredMobility("min_stay_duration", "flexible")).toBe("");
    expect(R.declaredMobility("preferred_frequency", "flexible")).toBe("");
    const lie = read("src/components/fiche/FicheLiee.tsx");
    // Jérémie, 30/12/2026 : une garde ne se dit jamais en kilomètres.
    expect(lie).not.toMatch(/geographic_radius|\bkm\b/);
    // Type et cadre du logement ont aussi une valeur d'office (maison, campagne) : jamais lus ici.
    expect(read("src/lib/fiche/lecture.ts")).toContain('db.from("properties").select("id")');
  });

  it("maison vide : seules les annonces en ligne se lisent, une garde confirmée retire la période", () => {
    const lecture = read("src/lib/ownerSitsRead.ts");
    expect(lecture).toContain('.in("status", ["published"])');
    expect(lecture).toContain("PUBLIC_OPEN_SITS");
    expect(read("src/lib/fiche/lecture.ts")).toContain("readOwnerSits(id, 0, 0)");
    // Les gardes passées ne donnent qu'un nombre, jamais une date.
    expect(read("src/lib/fiche/lecture.ts")).toContain('from("public_closed_sits").select("id"');
  });

  it("dates exactes en clair", () => {
    expect(R.exactDates("2027-02-12", "2027-02-14")).toBe("du 12 au 14 février 2027");
    expect(R.exactDates("2027-03-28", "2027-04-03")).toBe("du 28 mars au 3 avril 2027");
    expect(R.exactDates("2026-12-28", "2027-01-03")).toBe("du 28 décembre 2026 au 3 janvier 2027");
    expect(R.exactDates(null, null)).toBeNull();
  });

  it("venu récemment, et le timbre d'un avis seulement sans doute possible", () => {
    const now = new Date("2026-12-30T10:00:00Z");
    expect(R.isAroundLately("2026-12-01T00:00:00Z", now)).toBe(true);
    expect(R.isAroundLately("2026-08-01T00:00:00Z", now)).toBe(false);
    const a = { commune: "Rodilhan", region: "occitanie" }, b = { commune: "Nice", region: "x" };
    expect(R.stampForReview([a], null, 1)).toBe(a);
    expect(R.stampForReview([a, b], null, 2)).toBeNull();
  });

  it("les anciennes adresses d'onglet gardent une ancre présente dans la page", () => {
    const fiche = read("src/components/fiche/FicheMembre.tsx");
    for (const id of Object.values(R.TAB_ANCHORS)) expect(fiche).toContain(`id="${id}"`);
    for (const id of ["avis", "confiance"]) expect(fiche).toContain(`id="${id}"`);
  });

  it("photos d'un gardien : publiques seulement s'il l'a choisi", () => {
    const sql = read("drizzle/migrations/0288_fp2_fiche.sql");
    expect(sql).toContain("gallery_public boolean NOT NULL DEFAULT false");
    expect(sql).toMatch(/np\.gallery_public\s+AND public\.profile_visible_to_viewer/);
    expect(sql).toContain("('fiche_v2', false,");
    expect(read("src/components/fiche/FicheLiee.tsx")).toContain("enabled: !o.hasSession && o.galleryCount > 0");
  });

  it("aucun tiret long dans les textes", () => {
    for (const f of ["src/components/fiche/FicheMembre.tsx", "src/components/fiche/FicheLiee.tsx", "src/components/fiche/FicheAlbum.tsx", "src/components/fiche/FicheEcrire.tsx", "src/components/fiche/GalleryPublicChoice.tsx", "src/lib/fiche/regles.ts"]) expect(read(f)).not.toMatch(/[\u2013\u2014]/);
  });
});
