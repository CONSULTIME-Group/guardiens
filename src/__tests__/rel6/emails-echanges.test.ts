// Lot REL6 (22/12/2026) : emails d'échanges. La personne concernée vient en
// tête (portrait, prénom, lieu, extrait), l'expéditeur reste « Guardiens ».
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  daysAgo, msgExcerpt, pendingSubject, personLine, shortRange, stalledSubject, unconfirmedBenefits,
  unreadPreview, unreadSubject, QUICK_THINKING, QUICK_DECLINE, QUICK_CHANGED,
} from "../../../supabase/functions/_shared/rel6-copy";
import { FOUNDER_SENDER_NAME, transactionalSender } from "../../../supabase/functions/_shared/sender-address";

const T = "supabase/functions/_shared/transactional-email-templates";
const F = "supabase/functions";
const read = (f: string) => readFileSync(resolve(f), "utf8");
const LIST = ["unread-messages-reminder", "owner-pending-application-nudge", "discussion-stalled-nudge", "owner-sit-unconfirmed", "review-reminder"];

describe("REL6, la personne en tête", () => {
  it("chaque email d'échange montre la carte du membre concerné et un bouton peint", () => {
    for (const f of LIST) {
      const src = read(`${T}/${f}.tsx`);
      expect(src, f).toContain("<PersonCard");
      expect(src, f).toContain("<PaintedButton");
      expect(src, f).toContain("<LegalFooter");
    }
  });
  it("la ligne de lieu se compose de ce qui est connu, sans rien inventer", () => {
    expect(personLine("Annecy", 4)).toBe("Annecy · à 4 km de chez vous");
    expect(personLine("Annecy", null)).toBe("Annecy");
    expect(personLine(null, 0.4)).toBe("tout près de chez vous");
    expect(personLine("  ", null)).toBeNull();
    expect(personLine("Annecy", 5200)).toBe("Annecy");
    expect(personLine("Annecy", null, daysAgo(2))).toBe("Annecy · il y a 2 jours");
  });
  it("l'extrait reprend les mots du membre, coupés sur un mot", () => {
    expect(msgExcerpt("  Bonjour   Claire,  je suis disponible. ")).toBe("Bonjour Claire, je suis disponible.");
    expect(msgExcerpt("ok")).toBeNull();
    expect(msgExcerpt(undefined)).toBeNull();
    const long = msgExcerpt("mot ".repeat(90))!;
    expect(long.length).toBeLessThanOrEqual(171);
    expect(long.endsWith("…")).toBe(true);
  });
  it("les fonctions d'envoi transmettent portrait, ville et extrait", () => {
    const unread = read(`${F}/remind-unread-messages/index.ts`);
    expect(unread).toContain('select("first_name, avatar_url, city")');
    expect(unread).toContain("senderAvatarUrl: lead.senderAvatarUrl");
    const pending = read(`${F}/nudge-owner-pending-application/index.ts`);
    expect(pending).toContain("fetchPersonCard(serviceClient, app.sitter_id, app.owner_id)");
    expect(pending).toContain("applicationExcerpt: applicationMessage");
    expect(pending).toContain("fetchPersonCard(serviceClient, disc.sitter_id, disc.owner_id)");
    const unconfirmed = read(`${F}/nudge-owner-unconfirmed-sit/index.ts`);
    expect(unconfirmed).toContain("startDate: row.start_date");
    expect(unconfirmed).toContain("sitterAvatarUrl: person.avatarUrl");
    for (const f of ["send-avis-j1", "send-avis-j5"]) {
      const src = read(`${F}/${f}/index.ts`);
      expect(src, f).toContain("revieweeAvatarUrl: party.revieweeAvatarUrl");
      expect(src, f).toContain("dateRange: shortRange(sit.start_date, sit.end_date)");
    }
  });
  it("la lecture du portrait est facultative : une erreur rend une carte plus courte", () => {
    const src = read(`${F}/_shared/person-card.ts`);
    expect(src).toContain("catch {");
    expect(src).toContain("return EMPTY");
  });
});

describe("REL6, objets et textes", () => {
  it("le message à lire porte le prénom de la personne qui a écrit", () => {
    expect(unreadSubject({ topSenderFirstName: "Camille", conversationsCount: 1, unreadCount: 1 })).toBe("Camille vous a écrit");
    expect(unreadSubject({ topSenderFirstName: "Camille", conversationsCount: 3, unreadCount: 3 })).toBe("3 messages vous attendent sur Guardiens");
    expect(unreadSubject({})).toBe("Un message vous attend sur Guardiens");
    expect(unreadPreview({ messagePreview: "Bonjour Claire, je suis disponible." })).toBe("« Bonjour Claire, je suis disponible. »");
    expect(unreadPreview({ topSenderFirstName: "Camille" })).toBe("Camille vous a écrit sur Guardiens.");
  });
  it("les objets des relances propriétaire gardent le prénom du gardien", () => {
    expect(pendingSubject({ sitterFirstName: "Camille" })).toBe("Camille attend votre réponse");
    expect(pendingSubject({})).toBe("Un gardien attend votre réponse");
    expect(stalledSubject({ sitterFirstName: "Camille" })).toBe("Où en êtes-vous avec Camille ?");
  });
  it("les réponses en un clic sont reformulées", () => {
    expect([QUICK_THINKING, QUICK_DECLINE, QUICK_CHANGED]).toEqual(["Je réfléchis encore", "Décliner poliment", "Nos plans ont changé"]);
    expect(read(`${T}/owner-pending-application-nudge.tsx`)).toContain("label: QUICK_DECLINE");
    expect(read(`${T}/discussion-stalled-nudge.tsx`)).toContain("label: QUICK_CHANGED");
  });
  it("la garde à confirmer dit ce que la confirmation apporte", () => {
    expect(unconfirmedBenefits(["Camille"])[0]).toBe("Camille reçoit le Guide de la maison.");
    expect(unconfirmedBenefits(["Camille", "Louis"])[0]).toBe("Vos gardiens reçoivent le Guide de la maison.");
    const src = read(`${T}/owner-sit-unconfirmed.tsx`);
    expect(src).toContain("<DepartureTile");
    expect(src).toContain("<TipsList tips={unconfirmedBenefits(names)}");
  });
  it("les dates s'écrivent court", () => {
    expect(shortRange("2027-01-14", "2027-01-21")).toBe("du 14 au 21 janvier");
    expect(shortRange("2027-01-28", "2027-02-03")).toBe("du 28 janvier au 3 février");
    expect(shortRange("2027-02-01", "2027-02-03")).toBe("du 1er au 3 février");
    expect(shortRange("2027-01-14", null)).toBe("à partir du 14 janvier");
    expect(shortRange(null, "2027-01-21")).toBeNull();
  });
  it("les phrases retirées ne reviennent pas", () => {
    const all = LIST.map((f) => read(`${T}/${f}.tsx`)).join("\n") + read(`${F}/_shared/rel6-copy.ts`);
    for (const gone of [
      "augmente fortement vos chances",
      "vous n'avez pas encore répondu",
      "Pas encore décidé",
      "aucun avis ne pourra",
      "est terminée !",
      "Pourquoi laisser un avis",
      "il n'est pas relevé",
    ]) expect(all, gone).not.toContain(gone);
    expect(all).not.toMatch(/[—–]/);
  });
  it("l'avis garde les étoiles cliquables, le mot de Jérémie et une ligne pour l'avis Google", () => {
    const src = read(`${T}/review-reminder.tsx`);
    expect(src).toContain("note=${n}");
    expect(src).toContain('<JeremieSignature role="Cofondateur de Guardiens, avec Elisa" />');
    expect(src).toContain("GOOGLE_REVIEW_URL");
    expect(src.indexOf("<JeremieSignature")).toBeLessThan(src.indexOf("{REVIEW_GOOGLE}"));
  });
});

describe("REL6, expéditeur", () => {
  it("les cinq emails partent au nom de « Guardiens »", () => {
    for (const f of LIST) expect(transactionalSender(f, "Guardiens", "guardiens.fr").from, f).not.toContain(FOUNDER_SENDER_NAME);
  });
});

describe("REL7, restes de la revue", () => {
  it("les rappels d'avis J+10 et J+20 transmettent le portrait et les dates", () => {
    const src = read(`${F}/_shared/review-followup.ts`);
    expect(src).toContain('.select("id, title, start_date, end_date, user_id")');
    expect(src).toContain("revieweeAvatarUrl: (party.isOwner ? sitterProfile?.avatar_url : ownerProfile?.avatar_url) ?? null");
    expect(src).toContain("dateRange: shortRange(sit.start_date, sit.end_date)");
  });
  it("le brouillon presque prêt reçoit les visages à proximité, lecture facultative", () => {
    const sweep = read(`${F}/_shared/rel1-sweeps.ts`);
    expect(sweep).toContain("top_3_sitters: near.cards");
    expect(sweep).toContain("catch { near = null }");
    const fn = read(`${F}/send-sit-draft-reminder/index.ts`);
    expect(fn).toContain("loadNearby,");
    expect(fn).toContain("near.cards.filter((c) => !!c.avatar_url)");
  });
});

describe("REL8, relevé de la relance de brouillon", () => {
  it("le relevé garde les motifs des écartés en une ligne simple, avant les objets", () => {
    const fn = read(`${F}/send-sit-draft-reminder/index.ts`);
    expect(fn).toContain("skip_summary: skipSummary(skipReasons)");
    expect(fn.indexOf("skip_summary:")).toBeLessThan(fn.indexOf("skip_reasons: skipReasons"));
    expect(read(`${F}/_shared/cron-run-log.ts`)).toContain('typeof v === "string"');
  });
});

describe("REL9, bouton de test de l'admin et candidature sans prénom", () => {
  it("la fonction d'envoi accepte les en-têtes de supabase-js, comme l'aperçu", () => {
    for (const fn of ["send-transactional-email", "admin-preview-email"]) {
      expect(read(`${F}/${fn}/index.ts`), fn).toContain("x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version");
    }
  });
  it("sans prénom, la candidature en attente s'écrit en phrase et le bouton dit « Voir la candidature »", () => {
    const src = read(`${T}/owner-pending-application-nudge.tsx`);
    expect(src).toContain("{named || 'un gardien'} a candidaté");
    expect(src).toContain("'Voir la candidature'");
    expect(src).not.toContain("Répondre à {sitter}");
  });
});
