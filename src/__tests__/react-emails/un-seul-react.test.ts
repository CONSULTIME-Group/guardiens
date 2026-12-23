/**
 * 23/12/2026 : l'aperçu « Écrire à un membre » tombait en erreur. Sans deno.json à elle, la
 * fonction prenait le JSX du React 19 du site alors que ses gabarits et son rendu sont en 18.3.1.
 * Règle : toute fonction qui rend un gabarit d'email porte le même deno.json.
 */
import { describe, expect, it } from "vitest";
import { existsSync, readdirSync, readFileSync } from "node:fs";

const root = "supabase/functions";
const rendering = readdirSync(root).filter((d) => {
  const f = `${root}/${d}/index.ts`;
  return existsSync(f) && readFileSync(f, "utf8").includes("npm:@react-email/components");
});

describe("un seul React dans les emails", () => {
  it("les fonctions qui rendent un gabarit sont connues", () => {
    expect(rendering).toEqual(expect.arrayContaining(["admin-personal-message", "admin-preview-email", "send-transactional-email"]));
  });
  it.each(rendering)("%s épingle le JSX sur react 18.3.1", (d) => {
    expect(JSON.parse(readFileSync(`${root}/${d}/deno.json`, "utf8")).compilerOptions).toMatchObject({ jsx: "react-jsx", jsxImportSource: "npm:react@18.3.1" });
  });
});
