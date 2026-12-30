import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

// Lot PAR4 (12/11/2026) : notifications regroupées par sujet, sécurité en
// sommaire avec une page par sujet.
const settings = readFileSync(resolve(process.cwd(), "src/pages/Settings.tsx"), "utf8");

describe("PAR4", () => {
  it("une seule page d'emails : vos échanges, près de chez vous, Guardiens, cet appareil, l'équipe (REG2)", () => {
    const page = readFileSync(resolve(process.cwd(), "src/components/settings/EmailsSection.tsx"), "utf8");
    const order = ['title="Vos échanges"', 'title="Près de chez vous"', 'title="De la part de Guardiens"', "<PushNotificationsSection />", "<AdminTeamAlertsSection />"].map((t) => page.indexOf(t));
    expect(order.every((i) => i > 0)).toBe(true);
    expect([...order].sort((a, b) => a - b)).toEqual(order);
  });

  it("sécurité : un sommaire de quatre sujets, chacun à son adresse", () => {
    for (const id of ["password", "sessions", "identity", "pro"]) {
      expect(settings).toContain(`{ id: "${id}", label:`);
    }
    expect(settings).toContain('{ section: "security", focus: part }');
    expect(settings).toContain('data-testid="security-hub"');
    expect(settings).toContain('data-testid="security-back"');
    expect(settings).not.toContain("scrollIntoView");
    // Les invitations à vérifier son identité arrivent sur la page Identité.
    expect(settings).toContain('(searchParams.get("src") ? "identity" : null)');
  });
});
