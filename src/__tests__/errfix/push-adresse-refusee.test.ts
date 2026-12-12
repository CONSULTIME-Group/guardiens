import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { validatePushEndpoint } from "../../../supabase/functions/_shared/web-push/endpoint";

const source = readFileSync("src/lib/web-push.ts", "utf8");

describe("lot ERRFIX du 12/12 : adresse push refusée par le serveur", () => {
  it("le serveur refuse une adresse Windows (WNS) avec une requête", () => {
    const check = validatePushEndpoint("https://wns2-par02p.notify.windows.com/w/?token=abc");
    expect(check.ok).toBe(false);
  });
  it("une adresse FCM reste acceptée", () => {
    expect(validatePushEndpoint("https://fcm.googleapis.com/fcm/send/abc").ok).toBe(true);
  });
  it("le site contrôle l'adresse avant tout appel à push-subscription (activation et réparation)", () => {
    expect(source).toContain("validatePushEndpoint(sub.endpoint)");
    const first = source.indexOf("validatePushEndpoint(sub.endpoint)");
    const second = source.indexOf("validatePushEndpoint(sub.endpoint)", first + 1);
    expect(first).toBeGreaterThan(-1);
    expect(second).toBeGreaterThan(first);
    expect(source.indexOf("action: 'subscribe'")).toBeGreaterThan(first);
  });
});
