import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// Lot REG2 : couper les conseils ne coupe que les conseils.
const fn = (name: string) => readFileSync(`supabase/functions/${name}/index.ts`, "utf8");

describe("REG2, chaque réglage commande ses emails", () => {
  it.each(["send-alert-digest", "send-nearby-daily-digest", "send-mission-daily-digest"])("%s ne lit plus le réglage des conseils", (name) => {
    expect(fn(name)).not.toContain("product_emails");
  });
  it("les lieux suivent « Gardes » : arrêtés par « Jamais » et par « Un seul email, le mercredi »", () => {
    const src = fn("send-alert-digest");
    expect(src).toContain('.select("alert_emails, sit_alert_frequency")');
    expect(src).toContain("emailPrefs?.alert_emails === false");
    expect(src).toContain('(emailPrefs.sit_alert_frequency ?? "immediate") !== "immediate"');
  });
  it("les résumés suivent leur famille, coupée depuis un email ou depuis l'écran", () => {
    expect(fn("send-nearby-daily-digest")).toContain("pref?.digest_emails === false");
    expect(fn("send-mission-daily-digest")).toContain("prefs.new_mission_digest === false || prefs.digest_emails === false");
  });
});
