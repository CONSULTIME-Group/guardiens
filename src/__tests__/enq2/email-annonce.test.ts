// Lot ENQ2 (22/12/2026) : email d'annonce de l'enquête des premiers membres.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { enq2Closing, enq2Intro, enq2Subject, siteAgeMonths, ENQ2_ASK, ENQ2_URL } from "../../../supabase/functions/_shared/enq2-copy";
import { FOUNDER_SENDER_NAME, transactionalSender } from "../../../supabase/functions/_shared/sender-address";

const F = "supabase/functions";
const read = (f: string) => readFileSync(resolve(f), "utf8");

describe("ENQ2, textes", () => {
  it("l'objet porte le prénom", () => {
    expect(enq2Subject({ firstName: "Camille" })).toBe("Camille, sept questions pour dessiner Guardiens en 2027");
    expect(enq2Subject({})).toBe("Sept questions pour dessiner Guardiens en 2027");
  });
  it("l'âge du site et le nombre de membres se lisent à l'envoi", () => {
    expect(siteAgeMonths(new Date("2026-12-22T10:00:00Z"))).toBe(7);
    expect(siteAgeMonths(new Date("2027-01-05T10:00:00Z"))).toBe(7);
    expect(siteAgeMonths(new Date("2027-01-13T10:00:00Z"))).toBe(8);
    expect(enq2Intro(2104, new Date("2026-12-22T10:00:00Z"))).toBe("Guardiens a sept mois, et vous êtes déjà 2\u00a0104 à l’avoir rejoint. On en est très heureux, et il nous reste beaucoup à construire.");
    expect(enq2Intro(null, new Date("2026-12-22T10:00:00Z"))).toContain("la communauté grandit vite");
  });
  it("fêtes avant Noël, vœux ensuite", () => {
    expect(enq2Closing(new Date("2026-12-23T10:00:00Z"))).toBe("Joyeuses fêtes, et à très vite.");
    expect(enq2Closing(new Date("2026-12-27T10:00:00Z"))).toBe("Très belle année 2027, et à très vite.");
    expect(enq2Closing(new Date("2027-01-04T10:00:00Z"))).toBe("Très belle année 2027, et à très vite.");
  });
  it("sept questions, jusqu'au 10 janvier, bouton vers le tableau de bord", () => {
    expect(ENQ2_ASK).toContain("sept questions");
    expect(ENQ2_ASK).toContain("10 janvier");
    expect(ENQ2_URL.startsWith("https://guardiens.fr/dashboard?")).toBe(true);
    expect(read(`${F}/_shared/enq2-copy.ts`) + read(`${F}/_shared/transactional-email-templates/enquete-premiers-membres.tsx`)).not.toMatch(/[—–]/);
  });
});

describe("ENQ2, envoi", () => {
  it("le gabarit est au registre, classé avec les annonces, signé Elisa et Jérémie", () => {
    expect(read(`${F}/_shared/transactional-email-templates/registry.ts`)).toContain("'enquete-premiers-membres': enquetePremiersMembres");
    expect(read(`${F}/_shared/email-categories.ts`)).toContain("'enquete-premiers-membres'");
    expect(transactionalSender("enquete-premiers-membres", "Guardiens", "guardiens.fr").from).toContain(FOUNDER_SENDER_NAME);
  });
  it("lot ENQ3, deuxième vague : même gabarit pour l'anti-doublon, toute visite enregistrée, mêmes exclusions", () => {
    const preset = read("src/pages/admin/AdminMassEmails.tsx");
    const block = preset.slice(preset.indexOf('key: "enquete_premiers_membres_vague_2"'), preset.indexOf('key: "lancement_les_cles"'));
    for (const line of ["comptes_actifs: true", "exclude_suspended: true", "exclude_admins: true", "respect_product_optout: true", "seen_within_days: 3650", "exclude_survey_started: true", 'template_name: "enquete-premiers-membres"', 'utmContent: "vague_2"']) {
      expect(block, line).toContain(line);
    }
    // L'anti-doublon retire les destinataires de la première vague : la clé est le gabarit.
    const dedupe = read(`${F}/_shared/mass-email-dedupe.ts`);
    expect(dedupe).toContain('if (tpl) return { kind: "template", value: tpl };');
  });
  it("la cible : actifs, vus depuis 90 jours, enquête pas commencée, emails produit respectés", () => {
    const preset = read("src/pages/admin/AdminMassEmails.tsx");
    const block = preset.slice(preset.indexOf('key: "enquete_premiers_membres"'), preset.indexOf('key: "lancement_les_cles"'));
    for (const line of ["comptes_actifs: true", "exclude_admins: true", "respect_product_optout: true", "seen_within_days: 90", "exclude_survey_started: true", 'template_name: "enquete-premiers-membres"']) {
      expect(block, line).toContain(line);
    }
    const fn = read(`${F}/send-mass-email/index.ts`);
    // Lot ENQ2b : le filtre vit dans la requête. Posé après coup sur les lignes
    // (réduites à id, email, prénom), il écartait tout le monde : 0 destinataire vu en ligne le 22/12.
    expect(fn).toContain('query = query.gte("last_seen_at", new Date(Date.now() - filters.seen_within_days * 86400000).toISOString());');
    expect(fn.indexOf('query.gte("last_seen_at"')).toBeLessThan(fn.indexOf("const all: { id: string; email: string; first_name: string | null }[] = [];"));
    expect(fn).not.toContain("(p as { last_seen_at");
    expect(fn).toContain('.from("member_survey_runs")');
    expect(fn).toContain("memberCount: enqueteMemberCount");
  });
});
