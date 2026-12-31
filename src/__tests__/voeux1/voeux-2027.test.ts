// Lot VOEUX1 (31/12/2026) : vœux 2027 aux membres, avec le film.
import { readFileSync, statSync } from "node:fs";
import { describe, expect, it } from "vitest";
import * as copy from "../../../supabase/functions/_shared/voeux-2027-copy";
import { FOUNDER_SENDER_NAME, transactionalSender } from "../../../supabase/functions/_shared/sender-address";

const F = "supabase/functions/_shared";
const read = (p: string) => readFileSync(p, "utf8");
const TEXT = read(`${F}/voeux-2027-copy.ts`) + read(`${F}/transactional-email-templates/voeux-2027.tsx`);

describe("VOEUX1, email de vœux", () => {
  it("le film a son adresse YouTube : sans elle, l'email ne part pas", () => {
    expect(copy.VOEUX_FILM_URL).toMatch(/^https:\/\/youtu\.be\/[\w-]{11}$/);
  });
  it("l'objet porte le prénom", () => {
    expect(copy.voeuxSubject({ firstName: "Camille" })).toBe("Camille, très belle année 2027 (et un film pour vous)");
    expect(copy.voeuxSubject({})).toBe("Très belle année 2027 (et un film pour vous)");
  });
  it("règles d'écriture", () => {
    expect(TEXT).not.toMatch(/[—–]/);
    expect(TEXT.toLowerCase()).not.toMatch(/voisin/);
    expect(copy.VOEUX_THANKS).toContain("Guardiens est gratuit");
  });
  it("l'échange de maisons reste une question posée, pas un service annoncé", () => {
    expect(copy.VOEUX_NEWS.map((n) => n.title + n.line).join(" ")).not.toMatch(/échange de maison/i);
    expect(copy.VOEUX_EXCHANGE).toContain("Nous y réfléchissons");
  });
  it("une seule action peinte, image servie par le site", () => {
    expect(TEXT.match(/<PaintedButton /g)).toHaveLength(1);
    expect(statSync("public/email/voeux-2027-film.jpg").size).toBeLessThan(120_000);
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
