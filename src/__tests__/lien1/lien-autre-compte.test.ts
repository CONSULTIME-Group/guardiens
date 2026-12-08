/** Lot LIEN1 (08/12/2026) : fil d'un autre compte ouvert par un lien d'email. */
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

const HOOK = readFileSync("src/hooks/useAutoOpenConversation.ts", "utf8");
const PAGE = readFileSync("src/pages/Messages.tsx", "utf8");
const ANALYTICS = readFileSync("src/lib/analytics.ts", "utf8");

describe("LIEN1, conversation rattachée à un autre compte", () => {
  it("le crochet signale une conversation introuvable", () => {
    expect(HOOK).toContain("onUnavailable?: (convId: string) => void;");
    expect(HOOK).toContain('.eq("id", convId).maybeSingle();');
    expect(HOOK).toContain("if (!fetchError) onUnavailable?.(convId);");
  });
  it("la page affiche l'encadré et ses deux gestes", () => {
    expect(PAGE).toContain('data-testid="conversation-other-account"');
    expect(PAGE).toContain("Cette conversation est rattachée à un autre compte");
    expect(PAGE).toContain("Changer de compte");
    expect(PAGE).toContain("Rester sur ce compte");
    expect(PAGE).toContain("await logout();");
    const start = PAGE.indexOf('data-testid="conversation-other-account"');
    const box = PAGE.slice(start, PAGE.indexOf("Rester sur ce compte", start));
    expect(box.split("min-h-[44px]").length - 1).toBe(2);
    expect(PAGE).toContain('trackEvent("message_thread_unavailable"');
  });
  it("l'événement est déclaré", () => {
    expect(ANALYTICS).toContain('| "message_thread_unavailable"');
  });
});
