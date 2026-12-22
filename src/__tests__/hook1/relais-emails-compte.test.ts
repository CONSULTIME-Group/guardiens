import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import { relayAuthEmail } from "@/lib/authEmailRelay.server";

const post = (path: string, headers: Record<string, string>, body = '{"version":"1","é":true}') =>
  new Request(`https://guardiens.fr${path}`, { method: "POST", headers, body });
const signed = { "content-type": "application/json", "x-lovable-signature": "sha256=abc", "x-lovable-timestamp": "1797955000", cookie: "secret=1" };

describe("HOOK1 : relais des emails de compte", () => {
  it("laisse passer les autres adresses", async () => {
    expect(await relayAuthEmail(new Request("https://guardiens.fr/inscription"))).toBeNull();
    expect(await relayAuthEmail(new Request("https://guardiens.fr/lovable/email/autre", { method: "POST" }))).toBeNull();
  });

  it("transmet le corps et la signature intacts, sans les cookies", async () => {
    const send = vi.fn(async (_u: unknown, _i?: RequestInit) => new Response('{"success":true}', { status: 200, headers: { "content-type": "application/json" } }));
    const res = await relayAuthEmail(post("/lovable/email/auth/webhook", signed), send as unknown as typeof fetch);
    expect(res?.status).toBe(200);
    const [url, init] = send.mock.calls[0];
    expect(url).toBe("https://erhccyqevdyevpyctsjj.supabase.co/functions/v1/auth-email-hook");
    expect(new TextDecoder().decode(init!.body as ArrayBuffer)).toBe('{"version":"1","é":true}');
    const h = init!.headers as Headers;
    expect(h.get("x-lovable-signature")).toBe("sha256=abc");
    expect(h.get("x-lovable-timestamp")).toBe("1797955000");
    expect(h.get("cookie")).toBeNull();
  });

  it("refuse un appel sans signature, sans solliciter la fonction", async () => {
    const send = vi.fn();
    const res = await relayAuthEmail(post("/lovable/email/auth/webhook", { "content-type": "application/json" }), send as unknown as typeof fetch);
    expect(res?.status).toBe(401);
    expect(send).not.toHaveBeenCalled();
    expect((await relayAuthEmail(new Request("https://guardiens.fr/lovable/email/auth/webhook")))?.status).toBe(405);
  });

  it("rend le refus de la fonction tel quel, et 502 si elle est injoignable", async () => {
    const err = vi.spyOn(console, "error").mockImplementation(() => {});
    const refused = await relayAuthEmail(post("/lovable/email/auth/webhook", signed), (async () => new Response('{"error":"Invalid signature"}', { status: 401 })) as unknown as typeof fetch);
    expect(refused?.status).toBe(401);
    const down = await relayAuthEmail(post("/lovable/email/auth/webhook", signed), (async () => { throw new Error("réseau"); }) as unknown as typeof fetch);
    expect(down?.status).toBe(502);
    err.mockRestore();
  });

  it("est branché avant le routeur du site", () => {
    const src = readFileSync("src/server.ts", "utf8");
    expect(src.indexOf("relayAuthEmail(request)")).toBeGreaterThan(-1);
    expect(src.indexOf("relayAuthEmail(request)")).toBeLessThan(src.indexOf("const handler = await getServerEntry();"));
  });
});
