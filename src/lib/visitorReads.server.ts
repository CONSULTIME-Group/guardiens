/**
 * Lot DATA1 (30/12/2026) : côté serveur, le laissez-passer des listes de membres.
 *
 * 1. Le rendu des pages (donc ce que lit Google) ajoute l'en-tête x-guardiens-pass à ses propres lectures.
 * 2. /api/lecture relaie les lectures d'un visiteur dans le navigateur, si elles ont la forme de celles du site :
 *    une personne, un lieu, un département, un rayon, un comptage. La liste entière est refusée.
 * Le laissez-passer est lu en base avec la clé de service, gardé en mémoire et jamais envoyé au navigateur.
 */
import { guardedPath, LONG_READ, VISITOR_READ_PATH } from "@/lib/visitorReads";

export const PASS_HEADER = "x-guardiens-pass";
const PASS_TTL_MS = 10 * 60_000;
const RETRY_MS = 15_000;
const TIMEOUT_MS = 8_000;

type Env = Record<string, string | undefined>;
const env = (): Env => (typeof process !== "undefined" ? (process.env as Env) : {});
const baseUrl = () => String(import.meta.env.VITE_SUPABASE_URL ?? env()["SUPABASE_URL"] ?? "").replace(/\/+$/, "");
const publicKey = () => String(import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ?? env()["SUPABASE_PUBLISHABLE_KEY"] ?? "");

let rawFetch: typeof fetch | null = null;
const send: typeof fetch = (input, init) => (rawFetch ?? fetch)(input, init);
let kept: { pass: string | null; until: number } | null = null;

/** Le laissez-passer, ou null quand la clé de service ou la base manque. Une valeur, jamais une promesse partagée entre requêtes. */
export async function visitorPass(renew = false): Promise<string | null> {
  if (!renew && kept && kept.until > Date.now()) return kept.pass;
  const key = env()["SUPABASE_SERVICE_ROLE_KEY"];
  let pass: string | null = null;
  if (key && baseUrl()) {
    try {
      const headers: Record<string, string> = { apikey: key };
      if (!key.startsWith("sb_")) headers.authorization = `Bearer ${key}`;
      const res = await send(`${baseUrl()}/rest/v1/visitor_gate?select=pass`, { headers, signal: AbortSignal.timeout(TIMEOUT_MS) });
      const rows = res.ok ? ((await res.json()) as { pass?: string }[]) : [];
      pass = rows[0]?.pass || null;
    } catch {
      pass = null;
    }
  }
  // Une relecture ratée garde la valeur connue : le laissez-passer change rarement.
  if (!pass && kept?.pass) pass = kept.pass;
  kept = { pass, until: Date.now() + (pass ? PASS_TTL_MS : RETRY_MS) };
  return pass;
}

/** Lecture gardée avec le laissez-passer ; relu une fois si la base le refuse. */
async function readWithPass(url: string, init: RequestInit): Promise<Response> {
  const attempt = async (renew: boolean) => {
    const headers = new Headers(init.headers);
    const pass = await visitorPass(renew);
    if (pass) headers.set(PASS_HEADER, pass);
    return send(url, { ...init, headers });
  };
  const res = await attempt(false);
  return res.status === 401 || res.status === 403 ? attempt(true) : res;
}

let refused = 0;
/** Lectures refusées par la base depuis le démarrage : une page rendue pendant ce temps est incomplète, jamais gardée en cache. */
export const refusedReads = () => refused;

/** Rendu des pages : les lectures du serveur portent le laissez-passer. Posé une fois, au chargement de src/server.ts. */
export function installServerPass(host: { fetch: typeof fetch } = globalThis): void {
  if (rawFetch) return;
  rawFetch = host.fetch.bind(host);
  host.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = typeof input === "string" ? input : input instanceof URL ? input.href : null;
    if (!url || !guardedPath(url, baseUrl())) return send(input, init);
    const res = await readWithPass(url, init ?? {});
    if (res.status === 401 || res.status === 403) refused += 1;
    return res;
  };
}

const KEYED = ["id", "user_id", "property_id", "city_guide_id"];
const LIGHT = new Set(["id", "user_id", "city_guide_id", "source_url", "role", "latitude_approx", "longitude_approx"]);
const MAX_KEYS = 400;
const MAX_DEPARTMENTS = 15;
const MAX_SPAN = 6;

const listSize = (value: string) => (value.startsWith("in.(") ? value.split(",").length : value.startsWith("eq.") ? 1 : Infinity);

/** Vrai pour une lecture bornée, de la forme de celles du site. La liste entière des membres n'en fait pas partie. */
export function boundedRead(path: string, method: string): boolean {
  const [table, query = ""] = path.split("?");
  if (table.startsWith("rpc/")) return method === "POST" || method === "GET";
  if (method === "HEAD") return true;
  if (method !== "GET") return false;
  if (table === "public_helpers") return true;
  const q = new URLSearchParams(query);
  if (KEYED.some((k) => q.getAll(k).some((v) => listSize(v) <= MAX_KEYS))) return true;
  if (q.getAll("departement_code").some((v) => listSize(v) <= MAX_DEPARTMENTS)) return true;
  if (q.getAll("city").some((v) => /^(?:eq|ilike)\..*\p{L}{2}/u.test(v))) return true;
  if (q.getAll("or").some((v) => /city\.(?:eq|ilike)\./.test(v))) return true;
  const span = (column: string) => {
    const at = (op: string) => q.getAll(column).filter((v) => v.startsWith(`${op}.`)).map((v) => Number(v.slice(op.length + 1))).find(Number.isFinite);
    const [low, high] = [at("gte"), at("lte")];
    return low === undefined || high === undefined ? Infinity : high - low;
  };
  if (span("latitude_approx") <= MAX_SPAN && span("longitude_approx") <= MAX_SPAN * 2) return true;
  if (q.get("available_for_help") === "eq.true") return true;
  const columns = (q.get("select") ?? "*").replace(/\s/g, "").split(",");
  return columns.every((c) => LIGHT.has(c));
}

/** La demande vient d'une page du site : le navigateur le dit lui-même (sec-fetch-site), à défaut l'adresse d'origine. */
export function fromTheSite(request: Request): boolean {
  const site = request.headers.get("sec-fetch-site");
  if (site) return site === "same-origin";
  try {
    const host = new URL(request.headers.get("origin") ?? request.headers.get("referer") ?? "").hostname;
    return host === "guardiens.fr" || host.endsWith(".lovable.app") || host.endsWith(".lovableproject.com");
  } catch {
    return false;
  }
}

const reply = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), {
    status, headers: { "content-type": "application/json", "cache-control": "no-store", "x-robots-tag": "noindex", "x-lecture": "1" },
  });

/** Réponse de /api/lecture, ou null quand l'adresse ne le concerne pas. */
export async function relayVisitorRead(request: Request): Promise<Response | null> {
  const url = new URL(request.url);
  if (!url.pathname.startsWith(`${VISITOR_READ_PATH}/`)) return null;
  const rest = url.pathname.slice(VISITOR_READ_PATH.length + 1);
  // Contrôle avant de fermer la porte : le serveur connaît-il le laissez-passer ? La valeur n'est jamais dite.
  if (rest === "etat") return reply(200, { laissezPasser: (await visitorPass()) !== null });

  const long = rest === LONG_READ && request.method === "POST";
  const method = long ? "GET" : request.method;
  const body = request.method === "POST" ? await request.text() : undefined;
  if (body && body.length > 20_000) return reply(413, { message: "Demande trop longue" });
  const target = `${baseUrl()}/rest/v1/${long ? body : `${rest}${url.search}`}`;
  const path = guardedPath(target, baseUrl());
  if (!path) return reply(404, { message: "Lecture inconnue" });
  if (!fromTheSite(request)) return reply(403, { code: "42501", message: "Cette liste se lit sur guardiens.fr" });
  if (!boundedRead(path, method)) return reply(403, { code: "42501", message: "Précisez un lieu ou une personne" });

  const headers = new Headers({ apikey: publicKey(), authorization: `Bearer ${publicKey()}` });
  for (const name of ["accept", "accept-profile", "content-profile", "content-type", "prefer", "range", "range-unit"]) {
    const value = request.headers.get(name);
    if (value && !(long && name === "content-type")) headers.set(name, value);
  }
  try {
    const res = await readWithPass(target, { method, headers, body: long ? undefined : body, signal: AbortSignal.timeout(TIMEOUT_MS) });
    const out = new Headers({ "cache-control": "no-store", "x-robots-tag": "noindex", "x-lecture": "1" });
    for (const name of ["content-type", "content-range", "preference-applied"]) {
      const value = res.headers.get(name);
      if (value) out.set(name, value);
    }
    return new Response(request.method === "HEAD" ? null : await res.arrayBuffer(), { status: res.status, headers: out });
  } catch (error) {
    console.error("Lecture d'un visiteur : base injoignable", error);
    return new Response(null, { status: 502 });
  }
}
