/**
 * Verrou du lot RGPD2, étape 2 (09/12/2026) : un visiteur (anon) ne lit plus
 * les dates exactes ni les champs internes de la table sits.
 * Audit : claude/lots/rgpd2-audit-lectures-visiteur-08-decembre-2026.md.
 */
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

const SQL = readFileSync("drizzle/migrations/0212_rgpd2_droits_visiteur_sits.sql", "utf8");
const code = SQL.split("\n").filter((l) => !l.trim().startsWith("--")).join("\n");
const grantBlock = code.slice(code.indexOf("GRANT SELECT ("), code.indexOf(") ON public.sits TO anon;"));
const GRANTED = grantBlock.replace("GRANT SELECT (", "").split(",").map((c) => c.trim()).filter(Boolean);

/** Les 51 colonnes de sits au 09/12/2026 (information_schema, production). */
const ALL_COLUMNS = "id,user_id,property_id,title,start_date,end_date,flexible_dates,specific_expectations,open_to,status,created_at,cancelled_by,cancellation_reason,cancelled_at,is_urgent,environments,min_gardien_sits,logement_override,animaux_override,reminder_j7_sent,reminder_j48_sent,review_j1_sent,review_j5_sent,max_applications,accepting_applications,owner_message,daily_routine,cover_photo_url,availability_nudge_sent_at,published_at,unpublished_at,last_unpublished_reason,city,country,slug,updated_at,moderation_hidden_at,moderation_hidden_by,hidden_by,hidden_at,accepts_sitter_pets,accepts_sitter_children,departement_code,flexibility_notes,absence_reason,sitter_expectations,review_j10_sent,review_j20_sent,draft_hold_reason,draft_hold_reason_at,status_before_hidden".split(",");

const CLOSED = [
  "start_date", "end_date", "absence_reason", "sitter_expectations", "min_gardien_sits", "logement_override", "animaux_override",
  "cancelled_by", "cancellation_reason", "cancelled_at", "reminder_j7_sent", "reminder_j48_sent", "review_j1_sent", "review_j5_sent",
  "review_j10_sent", "review_j20_sent", "availability_nudge_sent_at", "last_unpublished_reason", "moderation_hidden_by", "hidden_by",
  "hidden_at", "draft_hold_reason", "draft_hold_reason_at", "status_before_hidden",
];

describe("RGPD2 étape 2, droits d'anon sur sits (migration 0212)", () => {
  it("retire d'abord tout droit de table, puis ouvre colonne par colonne", () => {
    const revoke = code.indexOf("REVOKE ALL ON TABLE public.sits FROM anon;");
    expect(revoke).toBeGreaterThan(-1);
    expect(code.indexOf("GRANT SELECT (")).toBeGreaterThan(revoke);
    expect(code).not.toMatch(/GRANT\s+(SELECT|ALL|INSERT|UPDATE|DELETE)\s+ON\s+(TABLE\s+)?public\.sits\s+TO\s+anon/i);
  });

  it("ni dates exactes ni champs internes pour anon", () => {
    for (const c of CLOSED) expect(GRANTED).not.toContain(c);
  });

  it("chaque colonne de sits est soit ouverte, soit fermée, jamais oubliée", () => {
    expect(GRANTED.length + CLOSED.length).toBe(ALL_COLUMNS.length);
    for (const c of ALL_COLUMNS) expect(GRANTED.includes(c) !== CLOSED.includes(c)).toBe(true);
    for (const c of CLOSED) expect(SQL).toContain(c);
  });

  it("garde ce que lisent les pages visiteur, la fiche publique et la règle des logements", () => {
    // Relevé en ligne du 09/12 : comptages /annonces et fiches villes, textes des cartes.
    for (const c of ["id", "user_id", "status", "city", "title", "owner_message", "daily_routine", "specific_expectations"]) expect(GRANTED).toContain(c);
    // « Properties are readable via active sits » (lue avec les droits du visiteur).
    for (const c of ["property_id", "moderation_hidden_at"]) expect(GRANTED).toContain(c);
    // Colonnes que get_public_sit rend à un visiteur.
    for (const c of ["slug", "country", "environments", "open_to", "accepting_applications", "max_applications", "flexible_dates", "flexibility_notes", "accepts_sitter_pets", "accepts_sitter_children", "published_at", "cover_photo_url"]) expect(GRANTED).toContain(c);
  });

  it("la lecture visiteur de /annonces reste sur ces colonnes", () => {
    const listings = readFileSync("src/pages/PublicListings.tsx", "utf8");
    expect(listings).toContain('.select("id, title, owner_message, daily_routine, specific_expectations")');
  });

  it("la règle du guide de la maison passe aux membres connectés", () => {
    expect(code).toContain("ALTER POLICY sitter_view_house_guide_during_sit ON public.house_guides TO authenticated;");
    expect(code).toContain("rgpd2_droits_visiteur");
  });
});
