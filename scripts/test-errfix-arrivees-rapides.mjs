// Test SQL du lot ERRFIX du 21/12/2026 : admin_landing_outcomes plus rapide, mêmes chiffres.
//
// Base éphémère (PGlite) : migrations 0144, 0162, 0166 et 0172 (version d'avant), relevé de
// admin_landing_outcomes pour six canaux, puis 0240 jouée deux fois (rejouable) et même
// relevé : les résultats doivent être identiques, canal par canal. Contrôle aussi : lecture
// refusée hors admin et rôle service.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const { PGlite } = await import(process.env.PGLITE_MODULE || '@electric-sql/pglite');
const db = new PGlite();
const root = new URL('../', import.meta.url);
const read = (f) => readFileSync(new URL(f, root), 'utf8');
const passed = [];

await db.exec(`
  CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role;
  CREATE SCHEMA auth;
  CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS $$
    SELECT nullif(current_setting('fixture.uid', true), '')::uuid $$;
  CREATE FUNCTION auth.role() RETURNS text LANGUAGE sql STABLE AS $$
    SELECT nullif(current_setting('fixture.role', true), '') $$;
  CREATE TABLE auth.users(id uuid PRIMARY KEY, email text, raw_user_meta_data jsonb, raw_app_meta_data jsonb,
    created_at timestamptz NOT NULL DEFAULT now());
  CREATE TYPE public.user_role AS ENUM ('owner', 'sitter', 'both');
  CREATE TYPE public.app_role AS ENUM ('admin', 'user');
  CREATE TABLE public.profiles(id uuid PRIMARY KEY, email text, role public.user_role DEFAULT 'sitter',
    arrival_intent text, account_status text, created_at timestamptz NOT NULL DEFAULT now());
  CREATE TABLE public.sitter_profiles(user_id uuid PRIMARY KEY);
  CREATE TABLE public.owner_profiles(user_id uuid PRIMARY KEY);
  CREATE TABLE public.sits(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid, published_at timestamptz);
  CREATE TABLE public.user_roles(user_id uuid, role public.app_role);
  CREATE FUNCTION public.has_role(_user_id uuid, _role public.app_role) RETURNS boolean LANGUAGE sql STABLE AS $$
    SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role) $$;
  CREATE TABLE public.analytics_events(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), event_type text, user_id uuid,
    source text, metadata jsonb, created_at timestamptz NOT NULL DEFAULT now());
  CREATE TABLE public.applications(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), sitter_id uuid);
  CREATE TABLE public.small_missions(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid, status text);
  CREATE TABLE public.small_mission_responses(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), responder_id uuid);
  CREATE TABLE public.outings(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), organizer_id uuid, status text);
  CREATE TABLE public.outing_attendees(outing_id uuid, user_id uuid);
`);
for (const f of ['0144_src1_source_inscription.sql', '0162_src2_canaux_sociaux.sql', '0166_trf2_leads.sql', '0172_seob_arrivees.sql']) {
  await db.exec(read(`drizzle/migrations/${f}`));
}

const id = (n) => `00000000-0000-0000-0000-${String(n).padStart(12, '0')}`;
const ADMIN = id(99);
await db.query(`INSERT INTO public.user_roles VALUES ($1, 'admin')`, [ADMIN]);

// Visites variées : moteur, assistant, utm d'assistant, réseau, direct, admin exclu,
// plusieurs pages par visite (seule la première compte), adresse avec requête et barre finale.
const views = [
  ['v1', '/house-sitting/lyon', { referrer: 'https://www.google.com/' }, null, 0],
  ['v1', '/annonces', { referrer: 'https://guardiens.fr/house-sitting/lyon' }, null, 1],
  ['v2', '/guides/lyon/', { referrer: 'https://www.bing.com/search?q=x' }, null, 0],
  ['v3', '/actualites/c-est-quoi-le-house-sitting', { referrer: 'https://chatgpt.com/' }, null, 0],
  ['v4', '/races/chat-burmese', { search: '?utm_source=perplexity.ai' }, null, 0],
  ['v5', '/', {}, null, 0],
  ['v6', '/house-sitting/lyon?x=1', { referrer: 'https://www.google.fr/' }, null, 0],
  ['v7', '/house-sitting/paris', { referrer: 'https://www.google.com/' }, ADMIN, 0],
  ['v8', '/annonces', { referrer: 'https://m.facebook.com/' }, null, 0],
  ['v9', '/annonces', { search: '?gclid=abc', referrer: 'https://www.google.com/' }, null, 0],
  ['v10', '/sorties', { ap: 'instagram' }, null, 0],
  ['v11', '/blog', { referrer: 'https://example.org/' }, null, 0],
  ['v12', '/gardiens/1', { search: '?utm_source=Google&utm_medium=organic' }, null, 0],
];
for (const [visit, path, meta, user, minutes] of views) {
  await db.query(
    `INSERT INTO public.analytics_events(event_type, user_id, source, metadata, created_at)
     VALUES ('page_view', $1, $2, $3::jsonb, now() - interval '2 days' + make_interval(mins => $4))`,
    [user, path, JSON.stringify({ visit_id: visit, ...meta }), minutes],
  );
}
await db.query(`INSERT INTO public.analytics_events(event_type, source, metadata) VALUES ('page_view', '/x', '{"referrer":"https://www.google.com/"}')`);

const CHANNELS = ['recherche_naturelle', 'ia', 'direct', 'facebook', 'google_ads', 'instagram', 'autre_site'];
async function snapshot() {
  await db.exec(`SET fixture.role = 'service_role'`);
  const out = {};
  for (const ch of CHANNELS) {
    const { rows } = await db.query(
      `SELECT public.admin_landing_outcomes(current_date - 29, current_date, $1) AS r`,
      [ch],
    );
    out[ch] = rows[0].r;
  }
  await db.exec(`RESET fixture.role`);
  return out;
}

const before = await snapshot();
assert.ok(before.recherche_naturelle.pages.length > 0, 'des arrivées Google dans le jeu');
assert.ok(before.ia.pages.length > 0, 'des arrivées d’assistants dans le jeu');

await db.exec(read('drizzle/migrations/0240_errfix_arrivees_rapides.sql'));
await db.exec(read('drizzle/migrations/0240_errfix_arrivees_rapides.sql'));
passed.push('migration rejouable');

const after = await snapshot();
for (const ch of CHANNELS) assert.deepEqual(after[ch], before[ch], `même résultat pour ${ch}`);
passed.push(`mêmes chiffres qu'avant (${CHANNELS.length} canaux)`);

const { rows: def } = await db.query(
  `SELECT pg_get_functiondef('public.admin_landing_outcomes(date,date,text)'::regprocedure) AS d`,
);
assert.ok(def[0].d.includes('errfix_arrivees_rapides'), 'repère posé');
assert.ok(!def[0].d.includes('trf2_page_view_source(e.metadata)'), 'source calculée après le dédoublonnage');
passed.push('repère et ordre de calcul');

await assert.rejects(
  db.query(`SELECT public.admin_landing_outcomes(current_date - 29, current_date, 'ia')`),
  /forbidden/,
);
passed.push('lecture refusée hors admin');

console.log(`test-errfix-arrivees-rapides : ${passed.length} contrôles au vert\n- ${passed.join('\n- ')}`);
