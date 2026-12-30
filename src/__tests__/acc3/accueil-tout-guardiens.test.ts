/** Lot ACC4 : l'email d'activation et le premier écran montrent la garde, les sorties et l'entraide. */
import { existsSync, readFileSync } from "node:fs";
import ts from "typescript";
import { describe, expect, it } from "vitest";

const read = (p: string) => readFileSync(p, "utf8");

describe("ACC4 : tout Guardiens dès l'inscription", () => {
  const mail = read("supabase/functions/_shared/email-templates/signup.tsx");
  it("l'email a un seul bouton, avant les quatre envies, et le lien de secours", () => {
    expect(mail.match(/<a href=\{confirmationUrl\}/g)).toHaveLength(1);
    expect(mail.match(/<Link href=\{confirmationUrl\}/g)).toHaveLength(1);
    expect(mail.indexOf("Activer mon compte")).toBeLessThan(mail.indexOf("LIFE.map"));
    for (const t of ["Garder une maison, ou confier la sienne", "Sortir et se retrouver", "Se rendre service", "Vivre une aventure"]) expect(mail).toContain(t);
  });
  it("l'email se compile : une faute ici arrêterait toutes les inscriptions par email", () => {
    const out = ts.transpileModule(mail, { reportDiagnostics: true, fileName: "signup.tsx", compilerOptions: { jsx: ts.JsxEmit.React, target: ts.ScriptTarget.ES2022 } });
    expect(out.diagnostics ?? []).toEqual([]);
  });
  it("chaque image de l'email est dans public/email", () => {
    for (const f of ["pinceau.jpg", "elisa.jpg", "jeremie.jpg", "art/envie-garde.png", "art/envie-sortie.png", "art/envie-coup.png", "art/envie-projet.png"]) expect(existsSync(`public/email/${f}`)).toBe(true);
  });
  it("le premier écran parle aussi des sorties et de l'entraide", () => {
    const s = read("src/pages/accueil/Parcours.tsx");
    expect(s).toContain("une rando le dimanche, une partie de cartes, un potager à arroser");
    expect(s).toContain("acc-scenes-tel");
  });
});
