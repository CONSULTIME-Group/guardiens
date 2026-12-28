import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const read = (p: string) => readFileSync(p, "utf8");

describe("ANNUL3 : le motif d'annulation reste entre les deux personnes et l'équipe", () => {
  it.each([
    "src/components/sits/CancelSitModal.tsx",
    "supabase/functions/_shared/transactional-email-templates/cancellation-by-owner.tsx",
    "supabase/functions/_shared/transactional-email-templates/cancellation-by-sitter.tsx",
    "supabase/functions/_shared/transactional-email-templates/cancellation-response-published.tsx",
  ])("%s n'annonce aucune publication", (p) => {
    expect(read(p)).not.toMatch(/publié sur (son|votre) profil|visible sur son profil|soumis à (modération|validation)/);
  });
});
