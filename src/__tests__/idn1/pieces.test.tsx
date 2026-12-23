/** Lot IDN1 (23/12/2026) : la pièce claire et au bon nom est validée, tout le reste va à l'équipe, rien n'est refusé automatiquement. */
import { describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { render, screen, fireEvent } from "@testing-library/react";
import { compareIdentityNames, decideIdentityOutcome, nameTokens, reviewLabel, REVIEW_REASONS } from "../../../supabase/functions/_shared/identity-review.ts";
import { monthLine, queueTitle, questionDraft, readCase, REFUSAL_REASONS, TOOL_RULES, type IdentityCheckRow } from "@/lib/admin/identityCase";
import { IdentityCaseCard } from "@/pages/admin/_components/verifications/IdentityCaseCard";
import { LEGAL_VERSIONS, versionInForce } from "@/config/legalVersions";

const NOW = new Date("2026-12-23T10:00:00Z");
const src = (p: string) => readFileSync(p, "utf8");
const ok = { is_valid: true, document_type: "national_id", confidence: 0.95, issue_date: "2021-05-03", expiry_date: "2031-05-03" };
const same = { declaredFirst: "Martine", declaredLast: "Durand", accountFirst: "Martine", accountLast: null, readFirst: "MARTINE, JEANNE", readLast: "DURAND", readUsage: null };

describe("IDN1, décision", () => {
  it("pièce claire, valable, au même nom : validée", () => {
    expect(decideIdentityOutcome(ok, same, NOW)).toMatchObject({ status: "verified", reasons: [] });
  });
  it.each([
    ["photo illisible", { ...ok, is_valid: false, rejection_category: "unreadable" }, same, ["unreadable"]],
    ["autre chose qu'une pièce", { ...ok, is_valid: false, document_type: "not_a_document" }, { ...same, readFirst: null, readLast: null }, ["not_identity_document"]],
    ["doute", { ...ok, is_valid: false, rejection_category: "other" }, same, ["doubt"]],
    ["confiance faible", { ...ok, confidence: 0.84 }, same, ["low_confidence"]],
    ["type inconnu", { ...ok, document_type: "other" }, same, ["document_type"]],
    ["pièce expirée", { ...ok, expiry_date: "2026-07-26" }, same, ["expired"]],
    ["dates incohérentes", { ...ok, issue_date: "2032-01-01" }, same, ["dates"]],
    ["nom différent", ok, { ...same, readLast: "LEFÈVRE" }, ["last_name"]],
    ["prénom différent", ok, { ...same, readFirst: "PAUL" }, ["first_name"]],
    ["nom illisible", ok, { ...same, readLast: "" }, ["name_unread"]],
    ["nom absent du compte", ok, { ...same, declaredLast: null }, ["name_missing"]],
    ["prénom du compte différent de celui écrit", ok, { ...same, accountFirst: "Sophie" }, ["first_name"]],
    ["nom du compte différent de celui écrit", ok, { ...same, accountLast: "Petit" }, ["last_name"]],
  ])("%s : relue par l'équipe", (_t, ai, names, reasons) => {
    expect(decideIdentityOutcome(ai, names, NOW)).toMatchObject({ status: "needs_review", reasons });
  });
  it("aucune réponse du modèle ne mène à un refus", () => {
    const values = [undefined, null, true, false, "", "x", 0, 1];
    for (const is_valid of values) for (const document_type of ["not_a_document", "other", "passport", null]) for (const rejection_category of ["unreadable", "not_identity_document", "other", null])
      expect(["verified", "needs_review"]).toContain(decideIdentityOutcome({ is_valid, document_type, rejection_category, confidence: 1 }, same, NOW).status);
    expect(decideIdentityOutcome(null, {}, NOW).status).toBe("needs_review");
    expect(src("supabase/functions/verify-identity/index.ts")).not.toMatch(/"rejected"|identity-rejected/);
  });
  it("le motif du journal ne contient aucun nom, les remarques sur les dates sont écartées", () => {
    const out = decideIdentityOutcome({ ...ok, red_flags: ["Document expiré", "Reflet sur la photo."] }, { ...same, readLast: "LEFEVRE" }, NOW);
    expect(out.notes).toEqual(["Reflet sur la photo"]);
    expect(reviewLabel(out.reasons)).toBe("Le nom est différent");
  });
});

describe("IDN1, noms", () => {
  const last = (declaredLast: string, readLast: string, readUsage: string | null = null) => compareIdentityNames({ ...same, declaredLast, readLast, readUsage }).last;
  it("accents, casse, traits d'union, apostrophes", () => {
    expect(nameTokens("D'Œuvre-Lefèvre J.")).toEqual(["oeuvre", "lefevre"]);
    expect(last("lefevre", "LEFÈVRE")).toBe("match");
    expect(last("Le Goff", "LE GOFF")).toBe("match");
    expect(compareIdentityNames({ ...same, declaredFirst: "Jean Pierre", accountFirst: "jean-pierre", readFirst: "JEAN-PIERRE, LOUIS" }).first).toBe("match");
  });
  it("nom d'usage et nom double acceptés", () => {
    expect(last("Durand", "LEFEVRE", "DURAND")).toBe("match");
    expect(last("Durand Lefèvre", "LEFEVRE", "DURAND")).toBe("match");
    expect(last("Durand", "DURAND LEFEVRE")).toBe("match");
  });
  it("une particule commune ne suffit pas", () => {
    expect(last("de La Tour", "DE LA CROIX")).toBe("different");
    expect(last("de", "DE LA CROIX")).toBe("different");
  });
  it("une initiale ne vaut pas un nom", () => {
    expect(compareIdentityNames({ ...same, declaredLast: null, accountLast: "D." }).last).toBe("missing");
  });
});

const row = (x: Partial<IdentityCheckRow> = {}): IdentityCheckRow => ({
  user_id: "u", declared_first: "Martine", declared_last: "Durand", read_first: "Martine", read_last: "Lefèvre", read_usage: null, document_type: "national_id", document_country: "France",
  expires_on: "2031-05-03", is_complete: true, is_sharp: true, has_watermark: true, reasons: ["last_name"], notes: [], read_at: "2026-12-23T08:40:00Z", checked_at: "2026-12-23T08:40:00Z", ...x,
});
const martine = { first_name: "Martine", last_name: null, identity_verification_status: "needs_review", identity_document_url: "u/identity-document.jpg", identity_selfie_url: null };

describe("IDN1, écran de l'équipe", () => {
  it("dit ce qui bloque et ce qui est bon", () => {
    const r = readCase(martine, row());
    expect(r.title).toBe("Le nom est différent");
    expect(r.detail).toBe("Le prénom correspond. Un nom d'épouse ou d'usage explique souvent cet écart.");
    expect(r.rows.map((x) => [x.account, x.piece, x.check])).toEqual([["Martine", "Martine", "match"], ["Durand", "Lefèvre", "different"]]);
    expect(r.good).toEqual(["Carte d'identité, France, entière sur la photo", "Valable jusqu'au 3 mai 2031", "Photo nette", "Filigrane posé par le membre : accepté"]);
  });
  it("pièce expirée, plusieurs motifs, outil en panne, écart entre compte et envoi", () => {
    const r = readCase(martine, row({ reasons: ["last_name", "expired"], expires_on: "2026-07-26", notes: ["Reflet"] }));
    expect(r.toCheck).toEqual(["La pièce est expirée depuis le 26 juillet 2026", "Reflet"]);
    expect(r.good.join()).not.toContain("Valable");
    expect(readCase(martine, undefined).title).toBe("L'outil n'a pas lu cette pièce");
    expect(readCase(martine, row({ read_at: null })).good).toEqual([]);
    expect(readCase({ ...martine, first_name: "Zabou" }, row()).rows[0].account).toBe("Zabou (écrit à l'envoi : Martine)");
  });
  it("titres et chiffres", () => {
    expect([queueTitle(0, 0), queueTitle(1, 3), queueTitle(2, 0), queueTitle(0, 1)]).toEqual(["Rien à relire", "1 pièce d'identité à relire", "2 pièces d'identité à relire", "1 dossier incomplet"]);
    expect(monthLine([{ result: "verified", channel: null }, { result: "verified", channel: "team" }, { result: "needs_review" }])).toBe("Sur les 30 derniers jours : 1 pièce validée par l'outil, 1 transmise à l'équipe.");
    expect(TOOL_RULES.filter(([, x]) => x === "Vous décidez")).toHaveLength(3);
  });
  it("message proposé sans aucun nom lu sur la pièce, textes sans tiret long", () => {
    const d = questionDraft(martine, ["last_name"]);
    expect(d.body).toContain("Bonjour Martine,");
    expect(d.body).not.toMatch(/Lefèvre|Durand/);
    expect(JSON.stringify([REVIEW_REASONS, REFUSAL_REASONS, TOOL_RULES, d, questionDraft(martine, ["expired"]), questionDraft({ ...martine, first_name: null }, [])])).not.toMatch(/[\u2013\u2014]/);
  });
  it("la photo ne se charge qu'à la demande, les trois gestes répondent", () => {
    const fns = { onOpen: vi.fn(), onApprove: vi.fn(), onWrite: vi.fn(), onReject: vi.fn(), onRemind: vi.fn() };
    const base = { title: "Martine", subtitle: "", avatarUrl: null, docPath: martine.identity_document_url, selfiePath: null, reading: readCase(martine, row()), firstName: "Martine", busy: false, history: [], ...fns };
    const { rerender, container } = render(<IdentityCaseCard {...base} />);
    expect(container.querySelector("img")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Voir : photo de la pièce" }));
    fireEvent.click(screen.getByRole("button", { name: "Valider" }));
    fireEvent.click(screen.getByRole("button", { name: "Écrire à Martine" }));
    fireEvent.click(screen.getByRole("button", { name: "Refuser" }));
    for (const f of [fns.onOpen, fns.onApprove, fns.onWrite, fns.onReject]) expect(f).toHaveBeenCalledTimes(1);
    rerender(<IdentityCaseCard {...base} docPath="u/identity-document.pdf" asset={{ docUrl: "https://x/y.pdf", selfieUrl: null, loading: false }} />);
    expect(screen.getByRole("link", { name: "Photo de la pièce, ouvrir le PDF" })).toBeTruthy();
    rerender(<IdentityCaseCard {...base} docPath={null} selfiePath="u/s.jpg" />);
    expect(screen.queryByRole("button", { name: "Valider" })).toBeNull();
    expect(screen.getByRole("button", { name: "Relancer" })).toBeTruthy();
  });
});

describe("IDN1, membre et confidentialité", () => {
  it("le nom est demandé, envoyé, et son usage expliqué", () => {
    const s = src("src/components/settings/IdentityVerificationSection.tsx");
    for (const t of ["Votre nom, comme sur la pièce", "Votre nom reste entre vous et l'équipe.", 'invoke("verify-identity", { body: { firstName', "La photo et le nom sont effacés 30 jours après la décision", "{isRefused && log.rejection_reason"]) expect(s).toContain(t);
    expect(s).not.toContain("last_name:");
  });
  it("les noms restent hors des journaux et s'effacent", () => {
    const fn = src("supabase/functions/verify-identity/index.ts");
    expect(fn).not.toMatch(/console\.\w+\([^)]*(verification\)|aiResult\))/);
    expect(src("supabase/functions/purge-identity-documents/index.ts")).toContain('rpc("purge_identity_checks"');
    expect(src("supabase/functions/admin-manage-identity-verification/index.ts")).toContain('from("identity_checks").delete()');
  });
  it("politique de confidentialité version 8", () => {
    expect(versionInForce("privacy", "2026-12-23").version).toBe("8");
    expect(LEGAL_VERSIONS.find((v) => v.document === "privacy" && v.version === "8")?.requiresReaccept).toBe(false);
    const page = src("src/pages/Privacy.tsx");
    expect(page).toContain("aucun refus n'est automatique");
    expect(page).not.toContain("Un refus automatique vise uniquement");
  });
});
