/**
 * Lot LIEN1 (08/12/2026) : lien d'email ouvert sur le mauvais compte.
 *
 * Pourquoi : le 30/11/2026, une membre a deux comptes sur le même téléphone
 * (navigateur connecté au compte A, application installée connectée au
 * compte B). Chaque clic dans un email ouvre les deux ; le navigateur consomme
 * le jeton /acces, l'application rejoue le même lien 3 à 7 s plus tard sous B.
 * consume_email_deep_link répondait « déjà consommé » avant « autre compte » :
 * B arrivait sur /messages/<id> d'une conversation hors de son compte, la
 * lecture en .single() échouait en silence et la liste s'affichait sans le fil.
 */
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const read = (p: string) => readFileSync(p, "utf8");
const MIG = "drizzle/migrations/0201_lien1_lien_autre_compte.sql";

describe("LIEN1, migration", () => {
  const sql = read(MIG);
  const fn = sql.slice(
    sql.indexOf("CREATE OR REPLACE FUNCTION public.consume_email_deep_link"),
    sql.indexOf("$function$;"),
  );

  it("« autre compte » passe juste après la lecture du jeton, avant « déjà consommé »", () => {
    const token = fn.indexOf("SELECT * INTO r FROM public.email_deep_link_tokens WHERE token = p_token;");
    const other = fn.indexOf("IF p_caller IS NOT NULL AND p_caller <> r.user_id THEN");
    const consumed = fn.indexOf("IF r.consumed_at IS NOT NULL THEN");
    expect(token).toBeGreaterThan(0);
    expect(other).toBeGreaterThan(token);
    expect(consumed).toBeGreaterThan(other);
    expect(fn.indexOf("IF r.expires_at <= now() THEN")).toBeGreaterThan(consumed);
    expect(fn.split("p_caller <> r.user_id").length - 1).toBe(1);
    expect(fn).toContain("RETURN jsonb_build_object('ok', false, 'reason', 'other_account', 'target_path', r.target_path);");
  });

  it("le reste du corps est celui de la production", () => {
    for (const s of [
      "public.consume_email_deep_link(p_token text, p_caller uuid DEFAULT NULL::uuid)",
      "SECURITY DEFINER",
      "SET search_path TO 'public'",
      "c_session_window constant interval := interval '2 hours';",
      "'reason', 'consumed', 'target_path', r.target_path",
      "'reason', 'forbidden'",
      "'same_account', true",
      "'reason', 'login_required'",
      "SELECT email INTO v_email FROM auth.users WHERE id = r.user_id;",
    ]) expect(fn).toContain(s);
    expect(sql).toContain("GRANT EXECUTE ON FUNCTION public.consume_email_deep_link(text, uuid) TO service_role;");
    expect(sql).not.toMatch(/[\u2013\u2014]/);
  });

  it("même liste de gabarits que la migration 0108", () => {
    const names = (src: string) => {
      const arr = src.slice(src.indexOf("c_session_templates constant text[] := ARRAY["));
      return Array.from(arr.slice(0, arr.indexOf("];")).matchAll(/'([a-z0-9-]+)'/g), (m) => m[1]).sort();
    };
    expect(names(sql)).toEqual(names(read("drizzle/migrations/0108_e24_questions_besoin.sql")));
  });

  it("contrat de production enregistré", () => {
    const contracts = JSON.parse(read("scripts/db/production-contracts.json")).contracts as Array<{ migration: string }>;
    expect(contracts.some((c) => c.migration === "0201_lien1_lien_autre_compte.sql")).toBe(true);
  });

  it("la page /acces a déjà son écran « autre compte »", () => {
    const page = read("src/pages/EmailDeepLink.tsx");
    expect(page).toContain('outcome.kind === "other_account"');
    expect(page).toContain("Ce lien est réservé à un autre compte");
  });
});

describe("LIEN1, ouverture du fil", () => {
  const hook = read("src/hooks/useAutoOpenConversation.ts");

  it("la conversation se lit en maybeSingle et l'absence remonte à la page", () => {
    expect(hook).toContain("onUnavailable?: (convId: string) => void;");
    expect(hook).toContain('.from("conversations").select("*").eq("id", convId).maybeSingle();');
    expect(hook).toContain("if (!fetchError) onUnavailable?.(convId);");
    expect(hook).not.toContain('.from("conversations").select("*").eq("id", convId).single();');
  });
});

describe("LIEN1, messagerie", () => {
  const page = read("src/pages/Messages.tsx");

  it("encadré sous l'en-tête de la liste, avec l'email du compte connecté", () => {
    expect(page).toContain("onUnavailable: (convId) => setUnavailableConvId(convId),");
    expect(page).toContain('data-testid="conversation-other-account"');
    expect(page).toContain('role="status"');
    expect(page).toContain("Cette conversation est rattachée à un autre compte");
    expect(page).toContain('Vous êtes connecté avec {user?.email || "un autre compte"}. Pour la lire, connectez-vous avec le compte qui a reçu l\'email.');
    expect(page.indexOf('data-testid="conversation-other-account"')).toBeGreaterThan(page.indexOf(">Vos échanges</h1>"));
    expect(page.indexOf('data-testid="conversation-other-account"')).toBeLessThan(page.indexOf('aria-label="Liste des conversations"'));
  });

  it("« Changer de compte » déconnecte puis ramène au fil, « Rester sur ce compte » revient à la liste", () => {
    const box = page.slice(page.indexOf('data-testid="conversation-other-account"'), page.indexOf('aria-label="Liste des conversations"'));
    expect(box).toContain("Changer de compte");
    expect(box).toContain("await logout();");
    expect(box).toContain("/login?redirect=${encodeURIComponent(next)}");
    expect(box).toContain("/messages/${unavailableConvId}");
    expect(box).toContain("Rester sur ce compte");
    expect(box).toContain('navigate("/messages", { replace: true });');
    expect(box.match(/min-h-\[44px\]/g)?.length).toBe(2);
    expect(page).toContain("const { user, activeRole, logout } = useAuth();");
  });

  it("l'événement est mesuré et déclaré", () => {
    expect(page).toContain('trackEvent("message_thread_unavailable"');
    expect(read("src/lib/analytics.ts")).toContain('| "message_thread_unavailable"');
  });
});
