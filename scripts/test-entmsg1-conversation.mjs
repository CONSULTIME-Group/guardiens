// Lot ENT-MSG1 (migration 0195), sur Postgres local (PGlite).
// Les fonctions que 0195 ne touche pas sont reprises en version réduite
// (get_or_create_conversation, mission_pending_responders, mission_link_for,
// update_conversation_on_message), avec la même règle d'orientation du fil :
// owner_id = auteur du besoin, sitter_id = personne qui répond.
// Couvre : « Je peux » ouvre le fil avec le message de la personne, une seule
// alerte (notification vers le fil, email avec conversationId, aucun
// « Nouveau message »), un fil par personne, le choix écrit une ligne neutre
// et un merci, aucun message au nom de l'auteur (page et jeton), la
// réactivation réécrit l'offre dans le même fil, un échec du message laisse
// passer la réponse, le rattrapage date l'offre de la réponse sans déplacer
// le fil.
import { readFileSync, readdirSync } from 'node:fs';
import assert from 'node:assert/strict';

const { PGlite } = await import(process.env.PGLITE_MODULE || '@electric-sql/pglite');
const db = new PGlite();
const root = new URL('../', import.meta.url);
const dir = new URL('drizzle/migrations/', root);
const file = (prefix) => new URL(readdirSync(dir).find((f) => f.startsWith(prefix)), dir);
const passed = [];
const ok = (name) => passed.push(name);

await db.exec(`
CREATE ROLE anon;CREATE ROLE authenticated;CREATE ROLE service_role;
CREATE SCHEMA auth; CREATE SCHEMA vault; CREATE SCHEMA net;
CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS $$ SELECT nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
CREATE TABLE vault.decrypted_secrets(name text, decrypted_secret text);
INSERT INTO vault.decrypted_secrets VALUES ('supabase_service_role_key', 'cle');
CREATE TABLE net.calls(id serial PRIMARY KEY, url text, body jsonb);
CREATE FUNCTION net.http_post(url text, headers jsonb, body jsonb) RETURNS bigint LANGUAGE sql AS $$
  INSERT INTO net.calls(url, body) VALUES (url, body) RETURNING id::bigint $$;

CREATE TYPE app_role AS ENUM('admin','user');
CREATE TYPE small_mission_status AS ENUM('open','in_progress','completed','cancelled');
CREATE TYPE small_mission_response_status AS ENUM('pending','accepted','declined','withdrawn');
CREATE TYPE small_mission_category AS ENUM('animals','house','garden','skills','transport','other','projet');
CREATE TYPE conversation_context AS ENUM('sit_application','mission_help','sitter_inquiry','helper_inquiry','owner_pitch');

CREATE TABLE profiles(id uuid PRIMARY KEY, email text, first_name text, avatar_url text);
CREATE TABLE small_missions(id uuid PRIMARY KEY, user_id uuid, title text, slug text, category small_mission_category DEFAULT 'skills',
  status small_mission_status DEFAULT 'open', updated_at timestamptz);
CREATE TABLE small_mission_responses(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), mission_id uuid, responder_id uuid, message text,
  status small_mission_response_status DEFAULT 'pending', created_at timestamptz DEFAULT now(), conversation_id uuid,
  accepted_at timestamptz, reactivated_at timestamptz, UNIQUE (mission_id, responder_id));
CREATE TABLE notifications(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid, type text, title text, body text, link text,
  actor_name text, actor_avatar_url text, read_at timestamptz, created_at timestamptz DEFAULT now());
CREATE TABLE admin_signals(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), signal_type text, severity text, entity_type text, entity_id uuid, metadata jsonb);
CREATE TABLE mission_action_tokens(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), mission_id uuid, helper_id uuid, action text, token text,
  used_at timestamptz, expires_at timestamptz DEFAULT now() + interval '14 days');
CREATE TABLE conversations(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), owner_id uuid, sitter_id uuid, sit_id uuid, small_mission_id uuid,
  context_type conversation_context, last_message_at timestamptz, first_message_sent boolean DEFAULT false,
  created_at timestamptz DEFAULT now(), updated_at timestamptz DEFAULT now());
CREATE TABLE messages(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), conversation_id uuid, sender_id uuid, content text,
  is_system boolean DEFAULT false, read_at timestamptz, created_at timestamptz DEFAULT now(), metadata jsonb, moderation_hidden_at timestamptz);
CREATE TABLE push_subscriptions(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid, enabled boolean DEFAULT true, opt_in_messages boolean DEFAULT true);
CREATE TABLE push_delivery_jobs(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), subscription_id uuid, user_id uuid, event_kind text, source_id uuid,
  context_id uuid, created_at timestamptz DEFAULT now(), UNIQUE (subscription_id, event_kind, source_id));

CREATE FUNCTION has_role(_user_id uuid, _role app_role) RETURNS boolean LANGUAGE sql STABLE AS $$ SELECT false $$;
CREATE FUNCTION mission_link_for(p_id uuid, p_slug text, p_category text) RETURNS text LANGUAGE sql IMMUTABLE AS $$
  SELECT '/petites-missions/' || p_id::text $$;
CREATE FUNCTION mission_pending_responders(p_mission_id uuid) RETURNS jsonb LANGUAGE sql STABLE AS $$ SELECT '[]'::jsonb $$;
-- Réduction de la production : mêmes participants, même recherche par besoin.
CREATE FUNCTION get_or_create_conversation(p_other_user_id uuid, p_context_type conversation_context, p_sit_id uuid DEFAULT NULL, p_small_mission_id uuid DEFAULT NULL)
 RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER AS $$
DECLARE v_me uuid := auth.uid(); v_owner uuid; v_sitter uuid; v uuid;
BEGIN
  SELECT user_id INTO v_owner FROM small_missions WHERE id = p_small_mission_id;
  v_sitter := CASE WHEN v_owner = v_me THEN p_other_user_id ELSE v_me END;
  SELECT id INTO v FROM conversations WHERE small_mission_id = p_small_mission_id AND owner_id = v_owner AND sitter_id = v_sitter LIMIT 1;
  IF v IS NULL THEN
    INSERT INTO conversations(owner_id, sitter_id, small_mission_id, context_type) VALUES (v_owner, v_sitter, p_small_mission_id, p_context_type) RETURNING id INTO v;
  END IF;
  RETURN v;
END $$;
-- Production du 30/11/2026, inchangée par 0195.
CREATE FUNCTION update_conversation_on_message() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
  IF NEW.is_system THEN RETURN NEW; END IF;
  UPDATE public.conversations SET last_message_at = NEW.created_at, first_message_sent = true, updated_at = NEW.created_at
   WHERE id = NEW.conversation_id;
  RETURN NEW;
END $$;
-- Garde-fou réduit : refuse un contenu marqué, pour vérifier qu'un échec du message laisse passer la réponse.
CREATE FUNCTION guard_message_no_llm_refusal() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF NEW.content LIKE '%REFUS%' THEN RAISE EXCEPTION 'llm_refusal'; END IF;
  RETURN NEW;
END $$;
-- Version réduite des déclencheurs BEFORE de la production, pour l'ordre.
CREATE FUNCTION enforce_mission_response_open() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF NEW.status = 'pending' AND (SELECT status FROM small_missions WHERE id = NEW.mission_id) <> 'open' THEN RAISE EXCEPTION 'mission_closed'; END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER trg_enforce_mission_response_open BEFORE INSERT ON small_mission_responses FOR EACH ROW EXECUTE FUNCTION enforce_mission_response_open();
CREATE TRIGGER trg_update_conv_on_message AFTER INSERT ON messages FOR EACH ROW EXECUTE FUNCTION update_conversation_on_message();
CREATE TRIGGER trg_guard_message_no_llm_refusal BEFORE INSERT ON messages FOR EACH ROW EXECUTE FUNCTION guard_message_no_llm_refusal();
`);

let n = 0;
const uid = (p) => `${p}-0000-4000-8000-${String(++n).padStart(12, '0')}`;
const asUser = (id) => db.query(`SELECT set_config('request.jwt.claim.sub', $1, false)`, [id ?? '']);
const owner = uid('11111111');
const camille = uid('33333333');
const karim = uid('33333333');
const nadia = uid('33333333');
for (const [id, name, email] of [[owner, 'martine', 'm@t.fr'], [camille, 'camille dupont', 'c@t.fr'], [karim, 'Karim', 'k@t.fr'], [nadia, 'Nadia', 'n@t.fr']]) {
  await db.query('INSERT INTO profiles(id,email,first_name) VALUES($1,$2,$3)', [id, email, name]);
}

// Existant avant 0195 : un besoin en cours, choisi par l'ancien jeton (premier message écrit au nom de l'autrice).
const legacy = uid('22222222');
await db.query("INSERT INTO small_missions(id,user_id,title,status) VALUES($1,$2,'Ourlets de rideaux','in_progress')", [legacy, owner]);
const legacyResp = uid('44444444');
await db.query("INSERT INTO small_mission_responses(id,mission_id,responder_id,message,status,created_at) VALUES($1,$2,$3,'Je peux vous aider. Je suis libre le mercredi 30 décembre.','accepted','2026-11-30T06:19:35Z')", [legacyResp, legacy, nadia]);
const legacyConv = uid('55555555');
await db.query("INSERT INTO conversations(id,owner_id,sitter_id,small_mission_id,context_type,last_message_at) VALUES($1,$2,$3,$4,'mission_help','2026-11-30T14:32:00Z')", [legacyConv, owner, nadia, legacy]);
await db.query("INSERT INTO messages(conversation_id,sender_id,content,is_system,created_at) VALUES($1,$2,'Personne retenue pour « Ourlets de rideaux ».',true,'2026-11-30T10:27:28Z')", [legacyConv, owner]);
await db.query("INSERT INTO messages(conversation_id,sender_id,content,created_at) VALUES($1,$2,'qd etes vous dispo ?','2026-11-30T14:32:00Z')", [legacyConv, nadia]);

// Migration 0195, puis les déclencheurs qu'elle redéfinit.
await db.exec(readFileSync(file('0195_'), 'utf8'));
await db.exec(`
CREATE TRIGGER trg_notify_new_mission_response AFTER INSERT OR UPDATE OF status ON small_mission_responses
  FOR EACH ROW EXECUTE FUNCTION notify_new_mission_response();
CREATE TRIGGER on_new_message AFTER INSERT ON messages FOR EACH ROW EXECUTE FUNCTION notify_new_message();
CREATE TRIGGER trg_messages_notify_email AFTER INSERT ON messages FOR EACH ROW EXECUTE FUNCTION trg_notify_new_message_email();
CREATE TRIGGER trg_push_enqueue_on_message AFTER INSERT ON messages FOR EACH ROW EXECUTE FUNCTION push_enqueue_on_message();
`);
await db.query('INSERT INTO push_subscriptions(user_id) VALUES($1),($2)', [owner, camille]);

// 1. Rattrapage.
{
  const { rows } = await db.query("SELECT sender_id, content, created_at, read_at, metadata FROM messages WHERE conversation_id = $1 AND metadata->>'kind' = 'mission_offer'", [legacyConv]);
  assert.equal(rows.length, 1);
  assert.equal(rows[0].sender_id, nadia);
  assert.equal(rows[0].content, 'Je peux vous aider. Je suis libre le mercredi 30 décembre.');
  assert.equal(new Date(rows[0].created_at).toISOString(), '2026-11-30T06:19:35.000Z');
  assert.ok(rows[0].read_at);
  const conv = (await db.query('SELECT last_message_at FROM conversations WHERE id = $1', [legacyConv])).rows[0];
  assert.equal(new Date(conv.last_message_at).toISOString(), '2026-11-30T14:32:00.000Z');
  const resp = (await db.query('SELECT conversation_id FROM small_mission_responses WHERE id = $1', [legacyResp])).rows[0];
  assert.equal(resp.conversation_id, legacyConv);
  const calls = (await db.query('SELECT count(*)::int c FROM net.calls')).rows[0].c;
  const notifs = (await db.query('SELECT count(*)::int c FROM notifications')).rows[0].c;
  assert.equal(calls + notifs, 0, 'rattrapage sans alerte');
  ok('rattrapage : offre datée de la réponse, fil inchangé, sans alerte');
}

// 2. « Je peux » ouvre le fil avec le message de la personne.
const mission = uid('22222222');
await db.query("INSERT INTO small_missions(id,user_id,title) VALUES($1,$2,'Un coup de main pour des ourlets')", [mission, owner]);
await asUser(camille);
const respA = (await db.query("INSERT INTO small_mission_responses(mission_id,responder_id,message) VALUES($1,$2,'Je peux vous aider. Je suis libre le mercredi 30 décembre.') RETURNING id, conversation_id", [mission, camille])).rows[0];
let convA;
{
  assert.ok(respA.conversation_id, 'la réponse porte son fil');
  convA = respA.conversation_id;
  const c = (await db.query('SELECT owner_id, sitter_id, context_type, small_mission_id, first_message_sent FROM conversations WHERE id = $1', [convA])).rows[0];
  assert.deepEqual([c.owner_id, c.sitter_id, c.context_type, c.small_mission_id, c.first_message_sent], [owner, camille, 'mission_help', mission, true]);
  const msgs = (await db.query('SELECT sender_id, content, is_system, metadata FROM messages WHERE conversation_id = $1', [convA])).rows;
  assert.equal(msgs.length, 1);
  assert.equal(msgs[0].sender_id, camille);
  assert.equal(msgs[0].is_system, false);
  assert.equal(msgs[0].metadata.kind, 'mission_offer');
  assert.equal(msgs[0].metadata.response_id, respA.id);
  ok('« Je peux » ouvre le fil, message de la personne en premier');
}

// 3. Une seule alerte, qui mène au fil.
{
  const notifs = (await db.query('SELECT type, link FROM notifications WHERE user_id = $1', [owner])).rows;
  assert.deepEqual(notifs.map((x) => x.type), ['mission_response_received']);
  assert.equal(notifs[0].link, `/messages/${convA}`);
  const calls = (await db.query('SELECT url, body FROM net.calls')).rows;
  assert.equal(calls.length, 1, 'un seul email');
  assert.ok(calls[0].url.endsWith('/send-transactional-email'));
  assert.equal(calls[0].body.templateData.conversationId, convA);
  const push = (await db.query("SELECT count(*)::int c FROM push_delivery_jobs WHERE event_kind = 'message'")).rows[0].c;
  assert.equal(push, 0);
  ok('une seule alerte : notification vers le fil, email avec le fil, aucun « Nouveau message »');
}

// 4. Un fil par personne ; un message refusé laisse passer la réponse.
await asUser(karim);
const respB = (await db.query("INSERT INTO small_mission_responses(mission_id,responder_id,message) VALUES($1,$2,'Je peux, je couds souvent. REFUS') RETURNING id, conversation_id", [mission, karim])).rows[0];
const convB = respB.conversation_id;
{
  assert.ok(convB && convB !== convA);
  const status = (await db.query('SELECT status FROM small_mission_responses WHERE id = $1', [respB.id])).rows[0].status;
  assert.equal(status, 'pending');
  const msgs = (await db.query('SELECT count(*)::int c FROM messages WHERE conversation_id = $1', [convB])).rows[0].c;
  assert.equal(msgs, 0, 'message refusé, réponse gardée');
  const conv = (await db.query('SELECT owner_id, sitter_id FROM conversations WHERE id = $1', [convB])).rows;
  assert.deepEqual(conv.map((c) => [c.owner_id, c.sitter_id]), [[owner, karim]], 'le fil existe, la réponse le porte');
  ok('un fil par personne, un message refusé laisse passer la réponse');
}

// 5. L'autrice répond dans le fil : alerte normale.
await asUser(owner);
await db.query("INSERT INTO messages(conversation_id,sender_id,content) VALUES($1,$2,'Merci ! Vers 14 h ?')", [convA, owner]);
{
  const n2 = (await db.query("SELECT count(*)::int c FROM notifications WHERE user_id = $1 AND type = 'new_message'", [camille])).rows[0].c;
  assert.equal(n2, 1);
  ok('une réponse de l\'autrice prévient normalement');
}

// 6. Le choix depuis la fiche : ligne neutre, merci aux autres, aucun message au nom de l'autrice.
{
  const res = (await db.query('SELECT accept_mission_response($1, true) AS r', [respA.id])).rows[0].r;
  assert.equal(res.conversation_id, convA);
  const sys = (await db.query("SELECT content, metadata FROM messages WHERE conversation_id = $1 AND is_system", [convA])).rows;
  assert.equal(sys.length, 1);
  assert.equal(sys[0].metadata.kind, 'mission_chosen');
  assert.equal(sys[0].content, 'Martine a choisi Camille pour « Un coup de main pour des ourlets ». Convenez ensemble du jour et du lieu.');
  const thanks = (await db.query("SELECT content FROM messages WHERE conversation_id = $1 AND is_system AND metadata->>'kind' = 'mission_declined'", [convB])).rows;
  assert.equal(thanks.length, 1);
  assert.equal(thanks[0].content, 'Martine a choisi une autre personne pour « Un coup de main pour des ourlets ». Merci pour votre proposition.');
  const fromOwner = (await db.query('SELECT content FROM messages WHERE sender_id = $1 AND NOT is_system', [owner])).rows.map((r) => r.content);
  assert.deepEqual(fromOwner, ['Merci ! Vers 14 h ?']);
  ok('choix : ligne neutre, merci aux autres, aucun message au nom de l\'autrice');
}

// 7. Le choix par jeton (email) : même chemin, rien au nom de l'autrice.
const mission2 = uid('22222222');
await db.query("INSERT INTO small_missions(id,user_id,title) VALUES($1,$2,'Arroser le potager')", [mission2, owner]);
await asUser(nadia);
const respN = (await db.query("INSERT INTO small_mission_responses(mission_id,responder_id,message) VALUES($1,$2,'Je passe arroser samedi.') RETURNING id, conversation_id", [mission2, nadia])).rows[0];
await asUser(null);
await db.query("INSERT INTO mission_action_tokens(mission_id,helper_id,action,token) VALUES($1,$2,'choose','tok-n')", [mission2, nadia]);
{
  const r = (await db.query("SELECT consume_mission_choose_token('tok-n') AS r")).rows[0].r;
  assert.equal(r.ok, true, JSON.stringify(r));
  assert.equal(r.conversation_id, respN.conversation_id);
  const msgs = (await db.query('SELECT sender_id, is_system, metadata FROM messages WHERE conversation_id = $1 ORDER BY created_at', [respN.conversation_id])).rows;
  assert.deepEqual(msgs.map((m) => [m.sender_id === nadia, m.is_system, m.metadata?.kind]), [[true, false, 'mission_offer'], [false, true, 'mission_chosen']]);
  ok('choix par email : même fil, aucun message au nom de l\'autrice');
}

// 8. Réactivation d'une réponse retirée : nouvelle offre dans le même fil.
const mission3 = uid('22222222');
await db.query("INSERT INTO small_missions(id,user_id,title) VALUES($1,$2,'Monter un meuble')", [mission3, owner]);
await asUser(karim);
const respK = (await db.query("INSERT INTO small_mission_responses(mission_id,responder_id,message) VALUES($1,$2,'Je peux venir mardi.') RETURNING id, conversation_id", [mission3, karim])).rows[0];
await db.query("UPDATE small_mission_responses SET status = 'withdrawn' WHERE id = $1", [respK.id]);
await db.query("UPDATE small_mission_responses SET status = 'pending', message = 'Finalement je peux jeudi.' WHERE id = $1", [respK.id]);
{
  const r = (await db.query('SELECT conversation_id FROM small_mission_responses WHERE id = $1', [respK.id])).rows[0];
  assert.equal(r.conversation_id, respK.conversation_id);
  const msgs = (await db.query("SELECT content FROM messages WHERE conversation_id = $1 AND metadata->>'kind' = 'mission_offer' ORDER BY created_at, content", [respK.conversation_id])).rows.map((m) => m.content);
  assert.deepEqual(msgs.sort(), ['Finalement je peux jeudi.', 'Je peux venir mardi.']);
  ok('réactivation : nouvelle offre dans le même fil');
}

// 9. Une personne qui répond à son propre besoin n'ouvre aucun fil (cas refusé ailleurs, garde-fou).
{
  await asUser(owner);
  const mission4 = uid('22222222');
  await db.query("INSERT INTO small_missions(id,user_id,title) VALUES($1,$2,'Test')", [mission4, owner]);
  const r = (await db.query("INSERT INTO small_mission_responses(mission_id,responder_id,message) VALUES($1,$2,'Moi-même') RETURNING conversation_id", [mission4, owner])).rows[0];
  assert.equal(r.conversation_id, null);
  ok('réponse à son propre besoin : aucun fil');
}

console.log(passed.map((p) => `ok ${p}`).join('\n'));
console.log(`${passed.length} contrôles verts`);
