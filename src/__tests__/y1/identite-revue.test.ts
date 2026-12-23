/**
 * Lot Y1 (P4-02, décision du fondateur du 13/10/2026) : les dates sont
 * contrôlées par le code, au plus un email de refus par 24 h. La décision
 * (jamais de refus automatique) est verrouillée par src/__tests__/idn1/.
 */
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import {
  asSentence,
  checkDocumentDates,
  identityRejectionEmailAllowed,
  isDateClaim,
  parseDocumentDate,
} from "../../../supabase/functions/_shared/identity-review.ts";

const NOW = new Date("2026-10-13T10:00:00Z");
const read = (p: string) => readFileSync(p, "utf8");

describe("Y1 P4-02, dates et textes", () => {
  it("lit les formats usuels et refuse une date impossible", () => {
    expect(parseDocumentDate("2025-03-01")?.toISOString().slice(0, 10)).toBe("2025-03-01");
    expect(parseDocumentDate("01/03/2025")?.toISOString().slice(0, 10)).toBe("2025-03-01");
    expect(parseDocumentDate("01.03.2025")?.toISOString().slice(0, 10)).toBe("2025-03-01");
    expect(parseDocumentDate("2025-02-30")).toBeNull();
    expect(parseDocumentDate("2025")).toBeNull();
    expect(parseDocumentDate("")).toBeNull();
    expect(parseDocumentDate(42)).toBeNull();
  });

  it("contrôle des dates", () => {
    expect(checkDocumentDates("", "", NOW).status).toBe("unknown");
    expect(checkDocumentDates("2025-01-01", "2035-01-01", NOW).status).toBe("ok");
    expect(checkDocumentDates("2027-01-01", "2037-01-01", NOW).status).toBe("issue_in_future");
  });

  it("les affirmations du modèle sur les dates sont reconnues", () => {
    expect(isDateClaim("Document expiré")).toBe(true);
    expect(isDateClaim("La date d'émission (2025) est postérieure")).toBe(true);
    expect(isDateClaim("Capture d'écran")).toBe(false);
  });

  it("un seul point en fin de motif", () => {
    expect(asSentence("Photo floue.")).toBe("Photo floue.");
    expect(asSentence("Photo floue")).toBe("Photo floue.");
    expect(asSentence("  ")).toBe("");
  });
});

type LogRow = { id: string };
function fakeClient(result: { data: LogRow[] | null; error: { message: string } | null }) {
  const calls: Array<[string, unknown[]]> = [];
  const builder: Record<string, unknown> = {};
  for (const m of ["from", "select", "eq", "in", "gte"]) {
    builder[m] = (...args: unknown[]) => {
      calls.push([m, args]);
      return builder;
    };
  }
  builder.limit = (...args: unknown[]) => {
    calls.push(["limit", args]);
    return Promise.resolve(result);
  };
  return { client: builder, calls };
}

describe("Y1 P4-02, un email de refus par 24 h", () => {
  const now = NOW.getTime();

  it("créneau libre sans envoi récent", async () => {
    const { client, calls } = fakeClient({ data: [], error: null });
    expect(await identityRejectionEmailAllowed(client, "Membre@Exemple.fr", now)).toBe(true);
    expect(calls).toContainEqual(["from", ["email_send_log"]]);
    expect(calls).toContainEqual(["eq", ["recipient_email", "membre@exemple.fr"]]);
    expect(calls).toContainEqual(["eq", ["template_name", "identity-rejected"]]);
    expect(calls).toContainEqual(["in", ["status", ["sent", "pending", "deferred"]]]);
    expect(calls).toContainEqual(["gte", ["created_at", new Date(now - 24 * 3600 * 1000).toISOString()]]);
  });

  it("créneau pris après un envoi dans les 24 h", async () => {
    const { client } = fakeClient({ data: [{ id: "x" }], error: null });
    expect(await identityRejectionEmailAllowed(client, "membre@exemple.fr", now)).toBe(false);
  });

  it("lecture en échec ou adresse absente : aucun email", async () => {
    const { client } = fakeClient({ data: null, error: { message: "boom" } });
    expect(await identityRejectionEmailAllowed(client, "membre@exemple.fr", now)).toBe(false);
    const { client: c2 } = fakeClient({ data: [], error: null });
    expect(await identityRejectionEmailAllowed(c2, "", now)).toBe(false);
  });
});

describe("Y1 P4-02, circuit branché", () => {
  it("verify-identity décide par le module", () => {
    const src = read("supabase/functions/verify-identity/index.ts");
    expect(src).toContain('from "../_shared/identity-review.ts"');
    expect(src).toContain("decideIdentityOutcome(verification, {");
    expect(src).not.toContain('if (!verification.is_valid) finalStatus = "rejected"');
    expect(src).not.toContain("verification.rejection_reason ||");
    expect(src).toContain("rejection_category");
    expect(src).toContain("expiry_date");
  });

  it("le refus de l'équipe garde le verrou C3 et le plafond d'email", () => {
    const src = read("supabase/functions/admin-manage-identity-verification/index.ts");
    expect(src).toContain("identity_verification_status.neq.rejected");
    expect(src).toContain("identityRejectionEmailAllowed(adminClient, email)");
    const admin = read("src/pages/admin/AdminVerifications.tsx");
    expect(admin).toContain("rejectingRef.current");
    expect(admin).toContain('"pending", "needs_review"');
  });

  it("le membre en revue lit que sa pièce est en cours de vérification", () => {
    const section = read("src/components/settings/IdentityVerificationSection.tsx");
    expect(section).toContain('label: "Pièce en cours de vérification"');
  });

  it("aucun module Deno importé par le module partagé", () => {
    const src = read("supabase/functions/_shared/identity-review.ts");
    expect(src).not.toMatch(/\bDeno\./);
    expect(src).not.toMatch(/^import /m);
  });
});
