/**
 * Lot DATA1 (30/12/2026) : côté serveur, le laissez-passer des listes de membres.
 *
 * 1. Le rendu des pages (donc ce que lit Google) ajoute l'en-tête x-guardiens-pass à ses propres lectures.
 * 2. /api/lecture relaie les lectures d'un visiteur dans le navigateur, si elles ont la forme de celles du site :
 *    une personne, un paquet nommé, un comptage. La liste entière est refusée.
 *    Lot DATA2 : les lectures se comptent par visiteur.
 *    Lot DATA3 : un lieu ne se lit plus en fiches. Pages ville et département, recherche de l'accueil :
 *    le relais choisit et ne rend que ce qui s'affiche (SHOWN).
 *    Lot RCH14 : la recherche de gardiens rend six profils et un nombre, choisis ici (/api/lecture/proches).
 * Le laissez-passer est lu en base avec la clé de service, gardé en mémoire et jamais envoyé au navigateur.
 */
import { guardedPath, LONG_READ, VISITOR_READ_PATH, type ShownKind } from "@/lib/visitorReads";
import { askedPoint, chooseSitters, nearbyBox, sittersAround, type SitterRow, type VisitorSitters } from "@/lib/visitorSitters";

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
/** Le site lit par paquets de 150 (AGENTS.md). */
const MAX_KEYS = 150;
/** Colonnes lues pour compter les lieux des guides. */
const GUIDE_COUNT = new Set(["id", "city_guide_id", "source_url"]);

const listSize = (value: string) => (value.startsWith("in.(") ? value.split(",").length : value.startsWith("eq.") ? 1 : Infinity);

/** Lecture bornée : une personne ou un paquet nommé, un comptage, une liste publique, ou refusée (null). */
function shape(path: string, method: string): { kind: "count" | "keys" | "list"; keys: number } | null {
  const [table, query = ""] = path.split("?");
  // Lot RCH14 : le vivier entier ne se lit plus sans compte.
  if (table.startsWith("rpc/search_sitter_pool")) return null;
  if (table.startsWith("rpc/")) return method === "POST" || method === "GET" ? { kind: "list", keys: 0 } : null;
  if (method === "HEAD") return { kind: "count", keys: 0 };
  if (method !== "GET") return null;
  const q = new URLSearchParams(query);
  const keys = Math.min(Infinity, ...KEYED.flatMap((k) => q.getAll(k).map(listSize)));
  if (keys <= MAX_KEYS) return { kind: "keys", keys };
  // Seule liste lue en entier sans compte : le nombre de lieux des guides. Lot DATA4 : plus les coups de main.
  const columns = (q.get("select") ?? "*").replace(/\s/g, "").split(",");
  if (table === "city_guide_places" && columns.every((c) => GUIDE_COUNT.has(c))) return { kind: "list", keys: 0 };
  return null;
}

/** Vrai pour une lecture de la forme de celles du site. La liste entière des membres, même réduite aux identifiants, n'en fait pas partie. */
export const boundedRead = (path: string, method: string): boolean => shape(path, method) !== null;

/** Lectures par visiteur et par heure : larges (une liste, plus de dix fiches) et courtes. */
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
      value = sittersAround(await pool(null, nearbyBox(point)), point, day);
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

const text = (v: unknown, max = 100): string => (typeof v === "string" ? v.trim().slice(0, max) : "");
const texts = (v: unknown, count: number): string[] => (Array.isArray(v) ? v.slice(0, count).map((t) => text(t)).filter(Boolean) : []);
const degrees = (v: unknown, max: number): number | null => (typeof v === "number" && Math.abs(v) <= max ? v : null);

/** Lot DATA3 : ce que la page affiche d'un lieu. Null quand la demande ne nomme aucun lieu. */
const SHOWN: Record<ShownKind, (ask: Record<string, unknown>) => Promise<unknown> | null> = {
  ville: (a) => {
    const city = text(a.city);
    if (city.length < 2) return null;
    return import("@/lib/citySitters").then((m) => m.readCitySitters({
      city, aggregateCities: texts(a.aggregateCities, 100), departmentCode: text(a.departmentCode, 3) || null,
      cityLat: degrees(a.cityLat, 90), cityLng: degrees(a.cityLng, 180),
    }));
  },
  departement: (a) => {
    const name = text(a.departmentName);
    return name ? import("@/lib/departmentSitters").then((m) => m.readDepartmentSitters(name, texts(a.neighborCodes, 15))) : null;
  },
  // Lot DATA4 : sans lieu, les personnes de toute la France.
  entraide: (a) => {
    const [lat, lng] = [degrees(a.lat, 85), degrees(a.lng, 180)];
    if ((lat === null || lng === null) && (a.lat != null || a.lng != null)) return null;
    return import("@/lib/entraideHelpers").then((m) => m.readHelpersShown(lat === null || lng === null ? null : [Number(lat.toFixed(2)), Number(lng.toFixed(2))]));
  },
  secteur: (a) => {
    const [city, lat, lng] = [text(a.city), degrees(a.lat, 85), degrees(a.lng, 180)];
    if (!city || lat === null || lng === null) return null;
    return import("@/lib/cityAnswer").then((m) => m.readCityAnswer(city, Number(lat.toFixed(2)), Number(lng.toFixed(2))));
  },
};

async function shownRead(request: Request, kind: ShownKind): Promise<Response> {
  if (!fromTheSite(request)) return reply(403, { message: "Cette liste se lit sur guardiens.fr" });
  if (request.method !== "POST") return reply(405, { message: "Lecture inconnue" });
  const body = await request.text();
  if (body.length > 20_000) return reply(413, { message: "Demande trop longue" });
  let ask: unknown = null;
  try { ask = JSON.parse(body); } catch { /* demande illisible : refusée plus bas */ }
  const found = ask && typeof ask === "object" ? SHOWN[kind](ask as Record<string, unknown>) : null;
  if (!found) return reply(400, { message: "Lieu inconnu" });
  try {
    return reply(200, await found);
  } catch (error) {
    console.error(`Lecture ${kind} : base injoignable`, error);
    return reply(502, { message: "Lecture impossible" });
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

  if (Object.hasOwn(SHOWN, rest)) return shownRead(request, rest as ShownKind);

  const long = rest === LONG_READ && request.method === "POST";
  const method = long ? "GET" : request.method;
  const body = request.method === "POST" ? await request.text() : undefined;
  if (body && body.length > 20_000) return reply(413, { message: "Demande trop longue" });
  const target = `${baseUrl()}/rest/v1/${long ? body : `${rest}${url.search}`}`;
  const path = guardedPath(target, baseUrl());
  if (!path) return reply(404, { message: "Lecture inconnue" });
  if (!fromTheSite(request)) return reply(403, { code: "42501", message: "Cette liste se lit sur guardiens.fr" });
  if (!boundedRead(path, method)) return reply(403, { code: "42501", message: "Précisez une personne" });

  const headers = new Headers({ apikey: publicKey(), authorization: `Bearer ${publicKey()}` });
  for (const name of ["accept", "accept-profile", "content-profile", "content-type", "prefer"]) {
    const value = request.headers.get(name);
    if (value && !(long && name === "content-type")) headers.set(name, value);
  }
  try {
    const [res, over] = await Promise.all([
      readWithPass(`${baseUrl()}/rest/v1/${path}`, { method, headers, body: long ? undefined : body, signal: AbortSignal.timeout(TIMEOUT_MS) }),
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
