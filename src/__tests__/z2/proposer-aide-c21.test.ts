/**
 * Lot Z2, audit C-21 (13/10/2026), remplacé par DEP-E3 (16/12/2026) : « Proposer mon aide » sur la
 * page Entraide n'écrit plus rien elle-même ; elle ouvre la carte d'entraide, dont l'enregistrement
 * (fonction ma-ligne) coche available_for_help après une écriture réussie.
 */
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const SRC = readFileSync("src/pages/EntraideHub.tsx", "utf8");

function goHelpBody(): string {
  const start = SRC.indexOf("const goHelp = () =>");
  const end = SRC.indexOf("const needState", start);
  expect(start).toBeGreaterThan(0);
  expect(end).toBeGreaterThan(start);
  return SRC.slice(start, end);
}

describe("DEP-E3, proposer son aide", () => {
  it("ouvre la carte d'entraide, connecté ou après l'inscription", () => {
    const body = goHelpBody();
    expect(body).toContain("navigate(AIDE_HREF);");
    expect(body).toContain("navigate(`/inscription?redirect=${encodeURIComponent(AIDE_HREF)}`);");
    expect(body).not.toContain('update({ available_for_help: true })');
  });

  it("l'enregistrement de la carte coche la disponibilité", () => {
    const fn = readFileSync("supabase/functions/ma-ligne/index.ts", "utf8");
    expect(fn).toContain(".update({ helps_with: check.value, available_for_help: true })");
  });
});
