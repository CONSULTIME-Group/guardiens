/** Lot EML5 : le suivi des ouvertures reste, déclaré, sans adresse IP ni logiciel, avec un réglage par membre. */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const fn = (f: string) => readFileSync(`supabase/functions/${f}/index.ts`, "utf8");

describe("EML5", () => {
  it("les emails gardent leur pixel et leurs liens suivis", () => {
    expect(fn("send-transactional-email")).toContain("track-email-pixel?mid=${messageId}");
    for (const f of ["send-mass-email", "process-mass-email-queue", "send-mass-email-proximity"]) expect(fn(f), f).toContain("massOpenPixelHtml(");
  });
  it("ni adresse IP ni logiciel ne sont lus", () => {
    for (const f of ["track-email-pixel", "track-email-click"]) expect(fn(f), f).not.toMatch(/user_agent|ip_prefix|x-forwarded-for|req\.headers/);
  });
  it("le refus d'un membre est lu avant chaque enregistrement", () => {
    const p = fn("track-email-pixel");
    expect(p.indexOf("openTrackingAllowed(supabase, sent.recipient_email)")).toBeLessThan(p.indexOf(".insert({"));
    expect(p).toContain("if (email && (await openTrackingAllowed(supabase, email)))");
  });
  it("la politique décrit le suivi et mène au réglage", () => {
    const t = readFileSync("src/pages/Privacy.tsx", "utf8");
    expect(t).toContain("Suivi de nos emails");
    expect(readFileSync("src/pages/EmailPreferences.tsx", "utf8")).toContain(".update({ open_tracking: prefs.open_tracking })");
  });
});
