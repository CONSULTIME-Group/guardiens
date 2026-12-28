import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { hasMedication } from "@/lib/medication";

const read = (p: string) => readFileSync(p, "utf8");

describe("HYG2 : champ médicament", () => {
  it.each(["Aucune", " aucun ", "Non", "Rien.", "Néant", "RAS", "Pas de traitement", "0", "-", "", "  ", null, undefined])("%s : aucun traitement", (v) => {
    expect(hasMedication(v)).toBe(false);
  });
  it.each(["Aucune, sauf un comprimé le soir", "Non, mais allergique au poulet", "Insuline 2 fois par jour", "Pas de comprimé sans repas"])("%s : affiché", (v) => {
    expect(hasMedication(v)).toBe(true);
  });
  it("une seule règle pour les deux écrans", () => {
    for (const f of ["src/components/sits/PublicSitView.tsx", "src/components/sits/views/tabs/TabAnimaux.tsx"]) expect(read(f), f).toContain("hasMedication(");
  });
});

describe("HYG2 : une réussite se vérifie", () => {
  it("la photo d'un message", () => {
    expect(read("src/pages/Messages.tsx")).toContain('if (insertError) { fail("persist", insertError); return; }');
  });
  it("archivage, notification et abonnements lisent l'erreur", () => {
    expect(read("src/pages/Messages.tsx")).toMatch(/const \{ error \} = await supabase\.from\("conversations"\)\.update\(\{ archived_by/);
    expect(read("src/pages/Notifications.tsx")).toMatch(/const \{ error \} = await supabase\.from\("notifications"\)\.delete/);
    expect(read("src/pages/admin/AdminSubscriptions.tsx")).not.toMatch(/^\s+await supabase\.from/m);
  });
});
