// Lot REL2 (22/12/2026) : règles communes des relances de propriétaires (les textes du
// rappel de brouillon sont testés dans src/__tests__/bro1/), règle des visages (photo obligatoire, membres actifs d'abord), expéditeur.
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { daysUntilStart, nearbyOthersLine } from "../../../supabase/functions/_shared/rel2-copy";
import { pickThree, type SitterRow } from "../../../supabase/functions/_shared/owner-noel-audience";
import { transactionalSender, FOUNDER_SENDER_NAME } from "../../../supabase/functions/_shared/sender-address";

const read = (f: string) => readFileSync(resolve(f), "utf8");
const TODAY = "2026-12-22";
const T = "supabase/functions/_shared/transactional-email-templates";

describe("REL2, règles communes", () => {
  it("départ passé ou date illisible : aucune ligne de départ", () => {
    expect(daysUntilStart("2026-12-01", TODAY)).toBeNull();
    expect(daysUntilStart(null, TODAY)).toBeNull();
    expect(daysUntilStart("2026-12-30", TODAY)).toBe(8);
  });
  it("« et N autres gardiens » compte les gardiens hors des visages montrés", () => {
    expect(nearbyOthersLine(42, 3, "42 gardiens à moins de 50 km de Lyon")).toEqual({ strong: "et 39 autres gardiens", rest: "à moins de 50 km de Lyon" });
    expect(nearbyOthersLine(4, 3, "4 gardiens à moins de 50 km de Lyon")).toEqual({ strong: "et 1 autre gardien", rest: "à moins de 50 km de Lyon" });
    expect(nearbyOthersLine(3, 3, "3 gardiens à moins de 50 km de Lyon")).toBeNull();
    expect(nearbyOthersLine(3, 0, "3 gardiens à moins de 50 km de chez vous")).toEqual({ strong: "3 gardiens", rest: "à moins de 50 km de chez vous" });
    expect(nearbyOthersLine(0, 0, null)).toBeNull();
  });
});

describe("REL2, visages des gardiens à proximité", () => {
  const NOW = Date.parse("2026-12-22T12:00:00Z");
  const ago = (d: number) => new Date(NOW - d * 86400000).toISOString();
  const row = (id: string, o: Partial<SitterRow>): SitterRow => ({ id, first_name: id, city: "Lyon", avatar_url: `https://x/${id}.jpg`, latitude: 45, longitude: 4, profile_completion: 80, identity_verified: false, ...o });
  it("jamais de gardien sans photo, même s'il est le plus proche", () => {
    const list = [{ row: row("a", { avatar_url: null }), km: 1 }, { row: row("b", { avatar_url: "  " }), km: 2 }, { row: row("c", {}), km: 9 }];
    expect(pickThree(list, NOW).map(n => n.row.id)).toEqual(["c"]);
    expect(pickThree([{ row: row("a", { avatar_url: null }), km: 1 }], NOW)).toEqual([]);
  });
  it("les membres vus depuis 30 jours d'abord, puis 90 jours, puis les autres, le plus proche en tête à activité égale", () => {
    const list = [
      { row: row("vieux", { last_seen_at: ago(200) }), km: 1 },
      { row: row("jamais", { last_seen_at: null }), km: 2 },
      { row: row("recent", { last_seen_at: ago(60) }), km: 3 },
      { row: row("actif-pres", { last_seen_at: ago(20) }), km: 12 },
      { row: row("actif-loin", { last_seen_at: ago(3) }), km: 30 },
    ];
    expect(pickThree(list, NOW).map(n => n.row.id)).toEqual(["actif-pres", "actif-loin", "recent"]);
  });
  it("le vivier lit la dernière visite, la relance ne transmet que des cartes avec photo", () => {
    expect(read("supabase/functions/_shared/owner-noel-audience.ts")).toMatch(/\.select\("[^"]*last_seen_at[^"]*"\)/);
    const fn = read("supabase/functions/send-sit-draft-reminder/index.ts");
    expect(fn).toContain("near.cards.filter(c => !!c.avatar_url)");
    for (const k of ["top_3_sitters: nearbyCards", "startDate: draft.start_date", "reminderStage: decision.stage"]) expect(fn).toContain(k);
  });
});

describe("REL2, gabarit et expéditeur", () => {
  it("signé Elisa et Jérémie, réponse lue, plus de signature Alma", () => {
    expect(transactionalSender("sit-draft-reminder", "Guardiens", "guardiens.fr").from).toContain(FOUNDER_SENDER_NAME);
    expect(transactionalSender("sit-draft-reminder", "Guardiens", "guardiens.fr").reply_to).toBeTruthy();
    const src = read(`${T}/sit-draft-reminder.tsx`);
    expect(src).toContain("<FoundersSignature />");
    expect(src).not.toMatch(/AlmaSignature|AlmaSignoff/);
    expect(read("supabase/functions/send-transactional-email/index.ts")).not.toMatch(/ALMA_SIGNED_TEMPLATES = new Set<string>\(\[[^\]]*'sit-draft-reminder'/);
  });
  it("chaque aquarelle d'email et le trait du bouton existent dans public/email, en PNG ou JPG", () => {
    const parts = read(`${T}/_relance-parts.tsx`);
    const keys = [...parts.slice(parts.indexOf("EMAIL_ART = {"), parts.indexOf("} as const")).matchAll(/^\s{2}(\w+): \{/gm)].map(m => m[1]);
    expect(keys.length).toBeGreaterThanOrEqual(9);
    for (const k of keys) expect(existsSync(resolve(`public/email/art/${k}.png`)), k).toBe(true);
    for (const f of ["pinceau.jpg", "trait-sauge.png", "elisa.jpg", "jeremie.jpg"]) expect(existsSync(resolve(`public/email/${f}`)), f).toBe(true);
    expect(parts).not.toMatch(/\.webp|\.svg/);
  });
});
