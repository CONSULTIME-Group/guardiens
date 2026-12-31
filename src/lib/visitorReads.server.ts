/**
 * Lot DATA1 (30/12/2026) : côté serveur, le laissez-passer des listes de membres.
 *
 * 1. Le rendu des pages (donc ce que lit Google) ajoute l'en-tête x-guardiens-pass à ses propres lectures.
 * 2. /api/lecture relaie les lectures d'un visiteur dans le navigateur, si elles ont la forme de celles du site :
 *    une personne, un lieu, un département, un rayon, un comptage. La liste entière est refusée.
 *    Lot DATA2 : un lieu rend au plus 400 fiches, et les lectures se comptent par visiteur.
 *    Lot RCH14 : la recherche de gardiens rend six profils et un nombre, choisis ici (/api/lecture/proches).
 * Le laissez-passer est lu en base avec la clé de service, gardé en mémoire et jamais envoyé au navigateur.
 */
import { guardedPath, LONG_READ, VISITOR_READ_PATH } from "@/lib/visitorReads";
import { askedPoint, chooseSitters, nearbyBox, nearbyRows, type SitterRow, type VisitorSitters } from "@/lib/visitorSitters";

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
/** Colonnes qui ne décrivent personne : une position approchée, un rôle, un rayon. */
const LIGHT = new Set(["id", "user_id", "city_guide_id", "source_url", "role", "available_for_help", "latitude_approx", "longitude_approx", "geographic_radius"]);
/** Lot DATA2 : le site lit par paquets de 150 (AGENTS.md), et 400 rayons d'un coup pour la grille d'une ville. */
const MAX_KEYS = 150;
const MAX_LIGHT_KEYS = 400;
const MAX_DEPARTMENTS = 15;
/** La grille d'une ville lit 5 degrés sur 7. */
const MAX_LAT_SPAN = 5;
const MAX_LNG_SPAN = 7;
/** Fiches rendues pour un lieu, sans page suivante. */
const MAX_ROWS = 400;
const MAX_LIGHT_ROWS = 1000;

const listSize = (value: string) => (value.startsWith("in.(") ? value.split(",").length : value.startsWith("eq.") ? 1 : Infinity);
const placeName = (value: string) => /^(?:eq|ilike)\..*\p{L}{2}/u.test(value);
/** « (city.ilike."*Lyon*",city.ilike."*Bron*") » : chaque branche nomme une ville, sinon la liste entière passe par l'autre. */
const CITY_BRANCH = String.raw`city\.(?:eq|ilike)\.(?:"(?:[^"\\]|\\.)*"|[^,()"]*)`;
const ONLY_CITIES = new RegExp(`^\\(${CITY_BRANCH}(?:,${CITY_BRANCH})*\\)$`);
const onlyCities = (value: string) =>
  ONLY_CITIES.test(value) && (value.match(new RegExp(CITY_BRANCH, "g")) ?? []).every((branch) => placeName(branch.slice("city.".length)));

/** Lecture bornée : une personne ou un paquet nommé, un lieu, une liste publique, ou refusée (null). */
function shape(path: string, method: string): { kind: "count" | "keys" | "place" | "list"; light: boolean; keys: number } | null {
  const [table, query = ""] = path.split("?");
  // Lot RCH14 : le vivier entier ne se lit plus sans compte.
  if (table.startsWith("rpc/search_sitter_pool")) return null;
  if (table.startsWith("rpc/")) return method === "POST" || method === "GET" ? { kind: "list", light: false, keys: 0 } : null;
  if (method === "HEAD") return { kind: "count", light: true, keys: 0 };
  if (method !== "GET") return null;
  const q = new URLSearchParams(query);
  const light = (q.get("select") ?? "*").replace(/\s/g, "").split(",").every((c) => LIGHT.has(c));
  const keys = Math.min(Infinity, ...KEYED.flatMap((k) => q.getAll(k).map(listSize)));
  if (keys <= (light ? MAX_LIGHT_KEYS : MAX_KEYS)) return { kind: "keys", light, keys };
  const span = (column: string) => {
    const at = (op: string) => q.getAll(column).filter((v) => v.startsWith(`${op}.`)).map((v) => Number(v.slice(op.length + 1))).find(Number.isFinite);
    const [low, high] = [at("gte"), at("lte")];
    return low === undefined || high === undefined ? Infinity : high - low;
  };
  // La marge couvre l'arrondi des décimales (45,76 + 2,5 - (45,76 - 2,5)).
  const near = span("latitude_approx") <= MAX_LAT_SPAN + 0.01 && span("longitude_approx") <= MAX_LNG_SPAN + 0.01;
  if (near || q.getAll("departement_code").some((v) => listSize(v) <= MAX_DEPARTMENTS) || q.getAll("city").some(placeName) || q.getAll("or").some(onlyCities)) {
    return { kind: "place", light, keys: 0 };
  }
  // Listes que des pages publiques montrent en entier : les coups de main, et le nombre de lieux des guides.
  if (table === "public_helpers" || q.get("available_for_help") === "eq.true") return { kind: "list", light, keys: 0 };
  if (table === "city_guide_places" && light) return { kind: "list", light, keys: 0 };
  return null;
}

/** Vrai pour une lecture de la forme de celles du site. La liste entière des membres, même réduite aux identifiants, n'en fait pas partie. */
export const boundedRead = (path: string, method: string): boolean => shape(path, method) !== null;

/** Un lieu rend au plus 400 fiches (1 000 positions), sans page suivante. Les autres lectures gardent leur forme. */
export function fittedRead(path: string, method: string): string {
  const s = shape(path, method);
  if (!s || s.kind !== "place") return path;
  const max = s.light ? MAX_LIGHT_ROWS : MAX_ROWS;
  const [table, query = ""] = path.split("?");
  const kept = query.split("&").filter((part) => part && !/^(?:limit|offset)=/i.test(part));
  const asked = Number(new URLSearchParams(query).get("limit") ?? max);
  return `${table}?${[...kept, `limit=${Number.isInteger(asked) && asked >= 0 ? Math.min(asked, max) : max}`].join("&")}`;
}

/** Lectures par visiteur et par heure : larges (un lieu, une liste, plus de dix fiches) et courtes. */
export const HOURLY = { large: 240, short: 1200 } as const;
/**
 * Mesure seule pour commencer : un dépassement s'écrit dans le journal du serveur, la lecture est rendue.
 * Passer à true après avoir constaté sur /api/lecture/etat que deux connexions différentes ont deux « appelant » différents.
 * Sinon tous les visiteurs partageraient un même compteur et la recherche se couperait pour tout le monde.
 */
export const REFUSE_OVER_QUOTA: boolean = false;

const RELAY_ADDRESS = /^(?:2a06:98c0:|10\.|127\.|192\.168\.|172\.(?:1[6-9]|2\d|3[01])\.|169\.254\.|::1$|f[cd][0-9a-f]{2}:|fe80:)/i;
/**
 * Adresse du visiteur derrière le Worker Cloudflare. Un robot écrit ce qu'il veut au début de x-forwarded-for ;
 * chaque relais ajoute à la fin l'adresse qu'il a vue. On lit donc depuis la fin, en sautant nos relais.
 */
export function visitorAddress(headers: Headers): string | null {
  const chain = (headers.get("x-forwarded-for") ?? "").split(",").map((v) => v.trim()).filter(Boolean).reverse();
  const seen = [...chain, headers.get("cf-connecting-ip")?.trim() ?? ""].find((v) => /^[0-9a-f.:]{3,45}$/i.test(v) && !RELAY_ADDRESS.test(v));
  return seen ?? null;
}

/** Empreinte propre à l'heure : l'adresse n'est écrite nulle part, et deux heures ne se rapprochent pas. */
async function visitorMark(address: string, secret: string): Promise<string> {
  const hour = new Date().toISOString().slice(0, 13);
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`lecture:${secret}:${hour}:${address}`));
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("").slice(0, 32);
}

/** Vrai si le visiteur a dépassé sa limite. Un compteur en panne ou une adresse inconnue laisse passer. */
async function overQuota(request: Request, path: string, method: string): Promise<boolean> {
  const s = shape(path, method);
  const key = env()["SUPABASE_SERVICE_ROLE_KEY"];
  const address = visitorAddress(request.headers);
  if (!s || s.kind === "count" || !key || !address) return false;
  const size = s.kind === "keys" && s.keys <= 10 ? "short" : "large";
  try {
    const headers: Record<string, string> = { apikey: key, "content-type": "application/json" };
    if (!key.startsWith("sb_")) headers.authorization = `Bearer ${key}`;
    const res = await send(`${baseUrl()}/rest/v1/rpc/geocode_quota_take`, {
      method: "POST", headers, signal: AbortSignal.timeout(2_000),
      body: JSON.stringify({ p_bucket: `lecture_${size}_${await visitorMark(address, key)}`, p_limit: HOURLY[size] }),
    });
    return res.ok && (await res.json()) === false;
  } catch {
    return false;
  }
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

const SITTER_COLUMNS = "user_id,first_name,avatar_url,city,bio,identity_verified,latitude_approx,longitude_approx";
const NEARBY_TTL_MS = 10 * 60_000;
const NEARBY_KEPT = 200;
const nearbyKept = new Map<string, { value: VisitorSitters; until: number }>();

/** Six gardiens et un nombre, autour d'un point ou en France. Null si la base ne répond pas. */
async function visitorSitters(point: { lat: number; lng: number } | null): Promise<VisitorSitters | null> {
  const day = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Paris" }).format(new Date());
  const key = `${day}|${point ? `${point.lat},${point.lng}` : "FR"}`;
  const known = nearbyKept.get(key);
  if (known && known.until > Date.now()) return known.value;
  const call = async (rpc: string, body: unknown) => {
    const res = await readWithPass(`${baseUrl()}/rest/v1/rpc/${rpc}`, {
      method: "POST", headers: { apikey: publicKey(), authorization: `Bearer ${publicKey()}`, "content-type": "application/json" },
      body: JSON.stringify(body), signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!res.ok) throw new Error(`${rpc.split("?")[0]} ${res.status}`);
    return res.json();
  };
  try {
    const pool = (country: string | null, filter: string) =>
      call(`search_sitter_pool?select=${SITTER_COLUMNS}&${filter}&limit=1000`, { p_country: country }) as Promise<SitterRow[]>;
    let value: VisitorSitters;
    if (point) {
      const rows = nearbyRows(await pool(null, nearbyBox(point)), point);
      value = { total: rows.length, sitters: chooseSitters(rows, point, day) };
    } else {
      const [rows, counts] = await Promise.all([
        pool("FR", "avatar_url=not.is.null&identity_verified=is.true"),
        call("search_sitter_country_counts", {}) as Promise<{ country: string; sitters: number }[]>,
      ]);
      const sitters = chooseSitters(rows, null, day);
      value = { total: Math.max(sitters.length, counts.find((c) => c.country === "FR")?.sitters ?? 0), sitters };
    }
    if (nearbyKept.size >= NEARBY_KEPT) nearbyKept.clear();
    nearbyKept.set(key, { value, until: Date.now() + NEARBY_TTL_MS });
    return value;
  } catch (error) {
    console.error("Gardiens à proximité : base injoignable", error);
    return null;
  }
}

/** Réponse de /api/lecture, ou null quand l'adresse ne le concerne pas. */
export async function relayVisitorRead(request: Request): Promise<Response | null> {
  const url = new URL(request.url);
  if (!url.pathname.startsWith(`${VISITOR_READ_PATH}/`)) return null;
  const rest = url.pathname.slice(VISITOR_READ_PATH.length + 1);
  // Contrôle avant de fermer la porte : le serveur connaît-il le laissez-passer ? La valeur n'est jamais dite.
  // « appelant » : début d'une empreinte de l'heure, pour vérifier que deux connexions sont bien distinguées.
  if (rest === "etat") {
    const address = visitorAddress(request.headers);
    return reply(200, { laissezPasser: (await visitorPass()) !== null, appelant: address ? (await visitorMark(address, "etat")).slice(0, 8) : null });
  }

  if (rest === "proches") {
    if (!fromTheSite(request)) return reply(403, { message: "Cette liste se lit sur guardiens.fr" });
    const point = askedPoint(url.searchParams);
    if (point === "invalid") return reply(400, { message: "Lieu inconnu" });
    const found = await visitorSitters(point);
    return found ? reply(200, found) : reply(502, { message: "Lecture impossible" });
  }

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
  for (const name of ["accept", "accept-profile", "content-profile", "content-type", "prefer"]) {
    const value = request.headers.get(name);
    if (value && !(long && name === "content-type")) headers.set(name, value);
  }
  try {
    const [res, over] = await Promise.all([
      readWithPass(`${baseUrl()}/rest/v1/${fittedRead(path, method)}`, { method, headers, body: long ? undefined : body, signal: AbortSignal.timeout(TIMEOUT_MS) }),
      overQuota(request, path, method),
    ]);
    if (over) {
      console.warn("Lecture d'un visiteur : limite de l'heure dépassée");
      if (REFUSE_OVER_QUOTA) return reply(429, { code: "54000", message: "Trop de lectures en une heure" });
    }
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
