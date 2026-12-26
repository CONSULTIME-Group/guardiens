/** Lot INV2 : /sits/new n'est pas une page, le formulaire est à /sits/create. */
import { expect, it } from "vitest";
import { readFileSync } from "node:fs";
it("« Créer mon annonce » mène au formulaire", () => {
  for (const f of ["src/components/messages/ContextHeaderCard.tsx", "src/components/sits/owner/InviteToMySitButton.tsx"]) {
    const s = readFileSync(f, "utf8");
    expect(s, f).toContain('to="/sits/create"');
    expect(s, f).not.toContain("/sits/new");
  }
});
