// Lot VOEUX1 (31/12/2026) : vœux 2027 aux membres, avec le film.
import { readFileSync, statSync } from "node:fs";
import { describe, expect, it } from "vitest";
import * as copy from "../../../supabase/functions/_shared/voeux-2027-copy";
import { VOEUX_AVIS_URL } from "../../../supabase/functions/_shared/voeux-2027-avis-copy";
import { FOUNDER_SENDER_NAME, transactionalSender } from "../../../supabase/functions/_shared/sender-address";

const F = "supabase/functions/_shared";
const read = (p: string) => readFileSync(p, "utf8");
const TEXT = read(`${F}/voeux-2027-copy.ts`) + read(`${F}/transactional-email-templates/voeux-2027.tsx`);

describe("VOEUX1, email de vœux", () => {
  it("le film a son adresse YouTube : sans elle, l'email ne part pas", () => {
    expect(copy.VOEUX_FILM_URL).toMatch(/^https:\/\/youtu\.be\/[\w-]{11}$/);
  });
  it("l'objet porte le prénom", () => {
    expect(copy.voeuxSubject({ firstName: "Camille" })).toBe("Camille, un film pour vous souhaiter une belle année");
    expect(copy.voeuxSubject({})).toBe("Un film pour vous souhaiter une belle année");
  });
  it("règles d'écriture", () => {
    expect(TEXT).not.toMatch(/[—–]/);
    expect(TEXT.toLowerCase()).not.toMatch(/voisin/);
    expect(copy.VOEUX_THANKS).toContain("Guardiens est gratuit");
  });
  it("l'échange de maisons reste une question posée, pas un service annoncé", () => {
    expect(copy.VOEUX_SCENES.map((n) => n.title + n.line).join(" ")).not.toMatch(/échange de maison/i);
    expect(copy.VOEUX_DEMANDE_ENQUETE.text).toContain("nous y réfléchissons");
  });
  it("VOEUX3 : une seule demande par email, Trustpilot aux actifs, l'enquête aux autres", () => {
    const mail = read(`${F}/transactional-email-templates/voeux-2027.tsx`);
    expect(mail).toContain("trustpilot === true ? VOEUX_DEMANDE_TRUSTPILOT : VOEUX_DEMANDE_ENQUETE");
    expect(mail.match(/<Demande /g)).toHaveLength(1);
    expect(copy.VOEUX_DEMANDE_TRUSTPILOT.text).toContain("ce qui pourrait être mieux");
    expect(JSON.stringify(copy.VOEUX_DEMANDE_TRUSTPILOT)).not.toMatch(/étoile|\bclés?\b|récompense|offert|cadeau/i);
    expect(copy.VOEUX_SURVEY_URL).toContain("https://guardiens.fr/enquete?");
    expect(read(`${F}/transactional-email-templates/registry.ts`)).toContain("'voeux-2027-actifs': voeux2027Actifs,");
    expect(read(`${F}/email-categories.ts`)).toContain("'voeux-2027-actifs',");
    expect(transactionalSender("voeux-2027-actifs", "Guardiens", "guardiens.fr").from).toContain(FOUNDER_SENDER_NAME);
    const admin = read("src/pages/admin/AdminMassEmails.tsx");
    const block = admin.slice(admin.indexOf('key: "voeux_2027_actifs"'), admin.indexOf('key: "voeux_2027_avis"'));
    for (const l of ["only_user_ids: []", "respect_product_optout: true", 'template_name: "voeux-2027-actifs"']) expect(block).toContain(l);
  });
  it("une seule action peinte, image servie par le site", () => {
    expect(TEXT.match(/<PaintedButton /g)).toHaveLength(1);
    for (const img of ["voeux-2027-film.jpg", ...copy.VOEUX_SCENES.map((s) => s.img), ...copy.VOEUX_TRIO.map((t) => t.img)]) expect(statSync(`public/email/${img}`).size).toBeLessThan(120_000);
  });
  it("VOEUX3 : le lien du site ouvre une page visible sans connexion", () => {
    expect(copy.VOEUX_CTA_URL).toContain("https://guardiens.fr/recherche?utm_source=email");
    expect(read("src/routes/recherche/index.tsx")).toContain("<PublicShellRoute>");
  });
  it("VOEUX3 : les clics vers le film et vers Trustpilot sont comptés", () => {
    const wrap = read(`${F}/email-link-wrap.ts`);
    expect(copy.VOEUX_DEMANDE_TRUSTPILOT.url).toBe(VOEUX_AVIS_URL);
    for (const url of [copy.VOEUX_FILM_URL, VOEUX_AVIS_URL]) expect(wrap).toContain(`'${url}'`);
  });
  it("registre, catégorie, expéditeur et ciblage", () => {
    expect(read(`${F}/transactional-email-templates/registry.ts`)).toContain("'voeux-2027': voeux2027,");
    expect(read(`${F}/email-categories.ts`)).toContain("'voeux-2027',");
    expect(transactionalSender("voeux-2027", "Guardiens", "guardiens.fr").from).toContain(FOUNDER_SENDER_NAME);
    const admin = read("src/pages/admin/AdminMassEmails.tsx");
    const block = admin.slice(admin.indexOf('key: "voeux_2027"'), admin.indexOf('key: "enquete_premiers_membres"'));
    for (const line of ["comptes_actifs: true", "exclude_suspended: true", "exclude_admins: true", "respect_product_optout: true", 'template_name: "voeux-2027"']) expect(block).toContain(line);
  });
});
