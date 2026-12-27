/** Lot PUB4 (27/12/2026) : le chemin vers la publication, les emails sans nouveauté, l'admin à 14 jours, les liens mesurés. */
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { maskPrivateMetadata, maskPrivateUrl } from "@/lib/urlPrivacy";
import { buildWorkList } from "@/lib/admin/pilotage";
import { buildGestures } from "@/lib/admin/gestures";
import { loadAlreadySentSits, loadPublishAlertedSits } from "../../../supabase/functions/_shared/publish-alerted-sits";

const read = (p: string) => readFileSync(resolve(process.cwd(), p), "utf8");

describe("liens mesurés", () => {
  it("masque l'adresse et le jeton, garde le reste", () => {
    expect(maskPrivateUrl("/login?email=anne%40ex.fr&ville=Lyon")).toBe("/login?email=masque&ville=Lyon");
    expect(maskPrivateUrl("/unsubscribe?token=abc123")).toBe("/unsubscribe?token=masque");
    expect(maskPrivateUrl("?ref=anne@ex.fr&utm_source=x")).toBe("?ref=masque&utm_source=x");
    expect(maskPrivateUrl("?redirect=%2Funsubscribe%3Ftoken%3Dabc%26x%3D1&a=2")).toBe("?redirect=%2Funsubscribe%3Ftoken%3Dmasque%26x%3D1&a=2");
  });
  it("laisse intacts la ville, la campagne et l'identifiant de clic publicitaire", () => {
    const s = "?ville=Saint-%C3%89tienne&utm_content=test&gclid=ABC&start=2027-05-01";
    expect(maskPrivateUrl(s)).toBe(s);
    const meta = { search: s, path: "/x" };
    expect(maskPrivateMetadata(meta)).toBe(meta);
  });
  it("la mesure du site et Google Analytics passent par ce masque", () => {
    expect(read("src/lib/analytics.ts")).toContain("maskPrivateMetadata(raw)");
    expect(read("src/lib/cookieConsent.ts").match(/maskPrivateUrl\(/g)).toHaveLength(3);
  });
});

describe("admin, candidature sans réponse depuis 14 jours", () => {
  const NOW = Date.parse("2026-12-27T08:00:00Z");
  const run = (hours: number, detected: string) => {
    const signals = ["a", "b"].map((id) => ({ id, signal_type: "pending_application", severity: "critical", entity_type: "application", entity_id: id, detected_at: detected, metadata: { sit_id: "s1", hours_since_created: hours } }));
    const model = buildWorkList({ sources: {}, signals, sits: [{ id: "s1", title: "Deux chats", city: "Lyon", start_date: "2027-02-20", country: "FR" }], queues: [], health: [], relances_failed_7d: 0 } as never, NOW);
    return { model, gestures: JSON.stringify(buildGestures(model, NOW)) };
  };
  it("remonte dans la liste, une ligne pour l'annonce", () => {
    const { model, gestures } = run(240, "2026-12-10T08:00:00Z");
    expect(model.items.map((i) => i.type)).toEqual(["pending_application"]);
    expect(model.items[0].title).toContain("le propriétaire qui n'a pas répondu");
    expect(gestures).toContain("Sans réponse depuis 27 jours");
    expect(model.autoTotal).toBe(0);
  });
  it("plus récente, elle reste aux relances automatiques", () => {
    const { model } = run(48, "2026-12-26T08:00:00Z");
    expect(model.items).toHaveLength(0);
    expect(model.autoTotal).toBe(2);
  });
});

describe("emails sans nouveauté", () => {
  const rows = [
    { user_id: "u", sit_ids: ["s1"], source: "sitter-daily-digest" },
    { user_id: "u", sit_ids: ["s2"], source: "notify-sitters-on-publish" },
  ];
  const client = () => {
    let data = rows;
    const q: any = { select: () => q, gte: () => q, order: () => q, range: async () => ({ data, error: null }), eq: (c: string, v: string) => { if (c === "source") data = data.filter((r) => r.source === v); return q; } };
    return { from: () => q };
  };
  it("relit tous les envois, et l'alerte immédiate garde sa lecture propre", async () => {
    expect([...(await loadAlreadySentSits(client())).get("u")!].sort()).toEqual(["s1", "s2"]);
    expect([...(await loadPublishAlertedSits(client())).get("u")!]).toEqual(["s2"]);
  });
  it("les deux récapitulatifs exigent une nouveauté", () => {
    expect(read("supabase/functions/send-nearby-daily-digest/index.ts")).toContain("'sans_nouveaute'");
    expect(read("supabase/functions/send-mutual-aid-weekly-digest/index.ts")).toContain("Number(r.nb_nouvelles ?? 0) > 0");
  });
});

describe("chemins vers la publication", () => {
  it("le logement est la première question, avant l'accueil d'Alma", () => {
    const src = read("src/pages/CreateSit.tsx");
    expect(src.match(/<InlineHousingTypeChoice/g)).toHaveLength(1);
    expect(src.indexOf('data-testid="create-housing-first"')).toBeLessThan(src.indexOf("<SitCreateWelcome"));
  });
  it("page ville : le propriétaire arrive sur la publication, le gardien sur l'inscription", () => {
    const src = read("src/components/city/CitySittersGrid.tsx");
    expect(src).toContain('hasAny ? ownerPublishHref(!user, "ville") : "/inscription"');
    expect(src).toContain('hasAny ? "Publier ma garde" : "Devenir gardien"');
  });
});
