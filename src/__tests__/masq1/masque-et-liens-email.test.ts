/**
 * Lot MASQ1 (26/12/2026) : le masque de demarrage d'un membre ne revient pas au premier clic,
 * et un lien d'email passe par une page sans l'application.
 */
import { readFileSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MEMBER_BOOT_SCRIPT } from "@/app/head-inline";
import { emailClickPage } from "@/lib/emailClickPage.server";

const MASK = "data-member-boot";
const masked = () => document.documentElement.hasAttribute(MASK);
const run = (code: string) => new Function(code)();
const flag = window as unknown as { __guardiensMemberBoot?: number };

describe("masque de demarrage d'un membre", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    delete flag.__guardiensMemberBoot;
    localStorage.setItem("sb-essai-auth-token", "{}");
  });
  afterEach(() => {
    vi.useRealTimers();
    localStorage.clear();
    document.documentElement.removeAttribute(MASK);
  });

  it("masque au chargement, leve par le garde-fou au bout de 4 s", () => {
    run(MEMBER_BOOT_SCRIPT);
    expect(masked()).toBe(true);
    vi.advanceTimersByTime(4000);
    expect(masked()).toBe(false);
  });

  it("rejoue par le routeur apres l'hydratation : la page reste visible", () => {
    run(MEMBER_BOOT_SCRIPT);
    document.documentElement.removeAttribute(MASK);
    run(MEMBER_BOOT_SCRIPT);
    expect(masked()).toBe(false);
  });

  it("connexion pendant la visite : le script rejoue avec une session ne masque rien", () => {
    localStorage.clear();
    run(MEMBER_BOOT_SCRIPT);
    localStorage.setItem("sb-essai-auth-token", "{}");
    run(MEMBER_BOOT_SCRIPT);
    expect(masked()).toBe(false);
  });
});

describe("page /go des emails", () => {
  const b64 = (s: string) =>
    btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  const click = async (
    query: string,
    send = vi.fn(async () => new Response()),
  ) => {
    const page = await emailClickPage(
      new Request(`https://guardiens.fr/go${query}`),
    )!.text();
    const code = /<script>([\s\S]*)<\/script>/.exec(page)![1];
    const replace = vi.fn();
    new Function("location", "fetch", code)({ search: query, replace }, send);
    return { to: replace.mock.calls.map((c) => c[0]), send };
  };

  it("note le clic et ouvre la bonne page, parametres et ancre compris", async () => {
    const url =
      "https://guardiens.fr/sits/abc?utm_source=email&utm_campaign=x#photos";
    const { to, send } = await click(`?mid=m1&u=${b64(url)}`);
    expect(to).toEqual([url]);
    expect(send).toHaveBeenCalledWith(
      `https://erhccyqevdyevpyctsjj.supabase.co/functions/v1/track-email-click?mid=m1&u=${b64(url)}`,
      { mode: "no-cors", keepalive: true },
    );
  });

  it.each(["https://youtu.be/6Ex7KECCMMA", "https://fr.trustpilot.com/evaluate/guardiens.fr"])("VOEUX3 : le clic vers %s est noté, puis l'adresse s'ouvre", async (url) => {
    const { to, send } = await click(`?mid=m1&u=${b64(url)}`);
    expect(to).toEqual([url]);
    expect(send).toHaveBeenCalledTimes(1);
    for (const f of ["supabase/functions/_shared/email-link-wrap.ts", "src/pages/EmailClickRedirect.tsx"]) expect(readFileSync(f, "utf8")).toContain(`'${url}'`);
  });

  it.each([
    ["autre vidéo YouTube", b64("https://youtu.be/autre")],
    ["autre site", b64("https://exemple.test/vol")],
    ["script", b64("javascript:alert(1)")],
    ["domaine ressemblant", b64("https://guardiens.fr.exemple.test/")],
    ["illisible", "%%%"],
  ])("adresse refusee (%s) : accueil", async (_nom, u) => {
    expect((await click(`?mid=m1&u=${u}`)).to).toEqual([
      "https://guardiens.fr",
    ]);
  });

  it("sans parametre : accueil, aucun clic note ; un suivi en panne n'arrete rien", async () => {
    const empty = await click("");
    expect(empty.to).toEqual(["https://guardiens.fr"]);
    expect(empty.send).not.toHaveBeenCalled();
    const down = vi.fn(() => {
      throw new Error("panne");
    });
    expect(
      (
        await click(
          `?mid=m&u=${b64("https://guardiens.fr/faq")}`,
          down as never,
        )
      ).to,
    ).toEqual(["https://guardiens.fr/faq"]);
  });

  it("page legere, hors index, jamais gardee, sans l'application", async () => {
    const r = emailClickPage(new Request("https://guardiens.fr/go/?mid=1"))!;
    expect(r.headers.get("x-robots-tag")).toBe("noindex");
    expect(r.headers.get("cache-control")).toBe("private, no-cache");
    const html = await r.text();
    expect(html.length).toBeLessThan(2048);
    expect(html).not.toContain("/assets/");
  });

  it("les autres adresses ne sont pas concernees, le serveur appelle bien la page", () => {
    for (const p of ["/", "/gofr", "/go/autre", "/guides"])
      expect(
        emailClickPage(new Request(`https://guardiens.fr${p}`)),
      ).toBeNull();
    expect(
      emailClickPage(
        new Request("https://guardiens.fr/go", { method: "POST" }),
      ),
    ).toBeNull();
    expect(readFileSync("src/server.ts", "utf8")).toContain(
      "emailClickPage(request)",
    );
  });
});
