// Lot SEC3 : une ligne créée par un membre part toujours de son état de départ.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';

const sql = readFileSync('scripts/db/a-appliquer/sec3.sql', 'utf8');
assert.equal(sql, readFileSync('drizzle/migrations/0272_sec3_creation_statuts.sql', 'utf8'), 'les deux exemplaires sont identiques');

const A = '11111111-1111-4111-8111-111111111111'; // hôte
const B = '22222222-2222-4222-8222-222222222222'; // gardien
const C = '33333333-3333-4333-8333-333333333333'; // autre membre
const S = 'aaaaaaaa-0000-4000-8000-00000000000'; // gardes
const M = 'bbbbbbbb-0000-4000-8000-00000000000'; // besoins
const FIL = 'cccccccc-0000-4000-8000-000000000001'; // conversation entre A et C

const db = new PGlite();
await db.exec(`
  CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role BYPASSRLS;
  CREATE SCHEMA auth; GRANT USAGE ON SCHEMA auth TO anon, authenticated, service_role;
  CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS $$ SELECT nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
  CREATE TYPE application_status AS ENUM ('pending','viewed','discussing','accepted','rejected','cancelled');
  CREATE TYPE small_mission_response_status AS ENUM ('pending','accepted','declined','withdrawn');
  CREATE TYPE verification_status AS ENUM ('pending','verified','rejected');

  CREATE TABLE sits(id uuid PRIMARY KEY, user_id uuid);
  CREATE TABLE applications(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), sit_id uuid NOT NULL, sitter_id uuid NOT NULL, message text DEFAULT '',
    status application_status NOT NULL DEFAULT 'pending', created_at timestamptz NOT NULL DEFAULT now(), viewed_at timestamptz, decline_reason text,
    decline_variant smallint, declined_at timestamptz, pricing_flag boolean NOT NULL DEFAULT false, guide_read_at timestamptz);
  CREATE TABLE small_missions(id uuid PRIMARY KEY, user_id uuid);
  CREATE TABLE conversations(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), owner_id uuid, sitter_id uuid, small_mission_id uuid, last_message_at timestamptz);
  CREATE TABLE messages(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), conversation_id uuid, sender_id uuid, content text);
  CREATE TABLE small_mission_responses(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), mission_id uuid NOT NULL, responder_id uuid NOT NULL,
    message text NOT NULL DEFAULT '', status small_mission_response_status NOT NULL DEFAULT 'pending', created_at timestamptz NOT NULL DEFAULT now(),
    conversation_id uuid, exchange_date date, helpful_count int NOT NULL DEFAULT 0, accepted_at timestamptz, choose_prompt_sent_at timestamptz,
    reactivated_at timestamptz, decline_reason text);
  CREATE TABLE reviews(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), sit_id uuid, reviewer_id uuid NOT NULL, reviewee_id uuid NOT NULL,
    overall_rating int NOT NULL, comment text DEFAULT '', published boolean DEFAULT false, created_at timestamptz NOT NULL DEFAULT now(),
    review_type text DEFAULT 'garde', response_status text DEFAULT 'aucune', response_submitted_at timestamptz,
    moderation_status text NOT NULL DEFAULT 'en_attente', moderation_hidden_by uuid, moderation_hidden_at timestamptz);
  CREATE TABLE external_experiences(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid, summary text NOT NULL DEFAULT '',
    verification_status verification_status NOT NULL DEFAULT 'pending', admin_note text);
  CREATE TABLE skills_library(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), label text NOT NULL, status text NOT NULL DEFAULT 'pending', merged_into uuid, first_submitted_by uuid);
  GRANT ALL ON ALL TABLES IN SCHEMA public TO anon, authenticated, service_role;

  INSERT INTO sits SELECT ('${S}'||n)::uuid, '${A}' FROM generate_series(1,9) n;
  INSERT INTO small_missions SELECT ('${M}'||n)::uuid, '${A}' FROM generate_series(1,9) n;
  INSERT INTO conversations(id, owner_id, sitter_id) VALUES ('${FIL}', '${A}', '${C}');

  CREATE FUNCTION sit_review_parties_ok(uuid, uuid) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
    SELECT EXISTS (SELECT 1 FROM sits s JOIN applications a ON a.sit_id=s.id AND a.status='accepted' WHERE s.id=$1
      AND ((s.user_id=auth.uid() AND a.sitter_id=$2) OR (a.sitter_id=auth.uid() AND s.user_id=$2))) $$;
  CREATE FUNCTION flag_pricing() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER AS $$ BEGIN IF NEW.message LIKE '%€%' THEN NEW.pricing_flag := true; END IF; RETURN NEW; END $$;
  CREATE TRIGGER trg_flag BEFORE INSERT ON applications FOR EACH ROW EXECUTE FUNCTION flag_pricing();
  -- Même logique que open_mission_offer_conversation (lot ENT-MSG1), réduite au fil et au message.
  CREATE FUNCTION open_offer() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
  DECLARE v_owner uuid; v_conv uuid; BEGIN
    IF TG_OP='INSERT' THEN IF NEW.status IS DISTINCT FROM 'pending' THEN RETURN NEW; END IF;
    ELSIF NOT (OLD.status='withdrawn' AND NEW.status='pending') THEN RETURN NEW; END IF;
    SELECT user_id INTO v_owner FROM small_missions WHERE id=NEW.mission_id;
    v_conv := NEW.conversation_id;
    IF v_conv IS NULL THEN SELECT id INTO v_conv FROM conversations WHERE small_mission_id=NEW.mission_id AND sitter_id=NEW.responder_id LIMIT 1; END IF;
    IF v_conv IS NULL THEN INSERT INTO conversations(owner_id,sitter_id,small_mission_id) VALUES (v_owner,NEW.responder_id,NEW.mission_id) RETURNING id INTO v_conv; END IF;
    NEW.conversation_id := v_conv;
    INSERT INTO messages(conversation_id,sender_id,content) VALUES (v_conv,NEW.responder_id,NEW.message);
    RETURN NEW; END $$;
  CREATE TRIGGER trg_zz_open_mission_offer_conversation BEFORE INSERT OR UPDATE OF status ON small_mission_responses FOR EACH ROW EXECUTE FUNCTION open_offer();
  CREATE FUNCTION publish_stale_reviews() RETURNS int LANGUAGE plpgsql SECURITY DEFINER AS $$ DECLARE n int; BEGIN
    UPDATE public.reviews SET published=true, moderation_status='valide' WHERE published=false AND moderation_status='en_attente' AND created_at < now() - interval '14 days';
    GET DIAGNOSTICS n = ROW_COUNT; RETURN n; END $$;
  -- Chemins du serveur : ils écrivent avec les droits de leur propriétaire.
  CREATE FUNCTION reapply_to_sit(p uuid) RETURNS void LANGUAGE sql SECURITY DEFINER AS $$ INSERT INTO public.applications(sit_id,sitter_id,status) VALUES (p,auth.uid(),'pending') $$;
  CREATE FUNCTION accept_application(p uuid) RETURNS void LANGUAGE sql SECURITY DEFINER AS $$ UPDATE public.applications SET status='accepted' WHERE id=p $$;
  CREATE FUNCTION accept_response(p uuid) RETURNS void LANGUAGE sql SECURITY DEFINER AS $$ UPDATE public.small_mission_responses SET status='accepted', accepted_at=now(), helpful_count=1 WHERE id=p $$;

  ALTER TABLE applications ENABLE ROW LEVEL SECURITY; ALTER TABLE small_mission_responses ENABLE ROW LEVEL SECURITY;
  ALTER TABLE reviews ENABLE ROW LEVEL SECURITY; ALTER TABLE external_experiences ENABLE ROW LEVEL SECURITY; ALTER TABLE skills_library ENABLE ROW LEVEL SECURITY;
  CREATE POLICY "Sitters can create applications" ON applications FOR INSERT TO authenticated WITH CHECK (auth.uid() = sitter_id);
  CREATE POLICY lire ON applications FOR SELECT USING (true);
  CREATE POLICY "Users can insert responses" ON small_mission_responses FOR INSERT TO authenticated WITH CHECK (auth.uid() = responder_id);
  CREATE POLICY lire ON small_mission_responses FOR SELECT USING (true);
  CREATE POLICY maj ON small_mission_responses FOR UPDATE TO authenticated USING (auth.uid() = responder_id);
  CREATE POLICY hote ON small_mission_responses FOR UPDATE TO authenticated USING (EXISTS (SELECT 1 FROM small_missions m WHERE m.id=mission_id AND m.user_id=auth.uid()));
  CREATE POLICY "Users can create reviews for their sits" ON reviews FOR INSERT TO authenticated
    WITH CHECK (auth.uid() = reviewer_id AND review_type IS DISTINCT FROM 'annulation' AND sit_review_parties_ok(sit_id, reviewee_id));
  CREATE POLICY lire ON reviews FOR SELECT USING (true);
  CREATE POLICY maj ON reviews FOR UPDATE USING (auth.uid() = reviewer_id);
  CREATE POLICY "Users can insert own experiences" ON external_experiences FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
  CREATE POLICY lire ON external_experiences FOR SELECT USING (true);
  CREATE POLICY "Authenticated can insert skills" ON skills_library FOR INSERT TO authenticated WITH CHECK (auth.uid() = first_submitted_by);
  CREATE POLICY lire ON skills_library FOR SELECT USING (true);
  INSERT INTO applications(sit_id, sitter_id, status) VALUES ('${S}9', '${B}', 'accepted');
`);

const as = async (id) => { await db.exec('RESET ROLE'); await db.query(`SELECT set_config('request.jwt.claim.sub',$1,false)`, [id]); await db.exec('SET ROLE authenticated'); };
const ins = (t, o) => db.query(`INSERT INTO ${t}(${Object.keys(o).join(',')}) VALUES (${Object.keys(o).map((_, i) => `$${i + 1}`).join(',')}) RETURNING *`, Object.values(o)).then((r) => r.rows[0]);
const refuse = (t, o, label) => assert.rejects(ins(t, o), /row-level security/, label);
const vieux = new Date(Date.now() - 60 * 864e5).toISOString();
const avis = { sit_id: `${S}9`, reviewer_id: B, reviewee_id: A, overall_rating: 5 };

// Avant : les défauts existent bien (chaque essai est annulé).
await as(B);
const avant = async (f) => { await db.exec('BEGIN'); await f(); await db.exec('ROLLBACK'); await as(B); };
await avant(async () => assert.equal((await ins('applications', { sit_id: `${S}1`, sitter_id: B, status: 'accepted' })).status, 'accepted'));
await avant(async () => { await ins('small_mission_responses', { mission_id: `${M}1`, responder_id: B, message: 'x', conversation_id: FIL });
  assert.equal((await db.query('SELECT 1 FROM messages WHERE conversation_id=$1', [FIL])).rows.length, 1); });
await avant(async () => { await ins('reviews', { ...avis, created_at: vieux }); assert.equal((await db.query('SELECT publish_stale_reviews() n')).rows[0].n, 1); });

await db.exec('RESET ROLE');
await db.exec(sql);
await db.exec(sql); // rejouable
await as(B);

// Candidatures
for (const status of ['viewed', 'discussing', 'accepted', 'rejected', 'cancelled']) await refuse('applications', { sit_id: `${S}1`, sitter_id: B, status }, status);
await refuse('applications', { sit_id: `${S}1`, sitter_id: B, created_at: vieux });
await refuse('applications', { sit_id: `${S}1`, sitter_id: C });
await refuse('applications', { sit_id: `${S}1`, sitter_id: B, viewed_at: vieux });
const cand = await ins('applications', { sit_id: `${S}1`, sitter_id: B, message: 'Bonjour', status: 'pending' });
assert.equal(cand.status, 'pending');
await ins('applications', { sit_id: `${S}2`, sitter_id: B });
assert.equal((await ins('applications', { sit_id: `${S}3`, sitter_id: B, message: 'à 20 €' })).pricing_flag, true, 'un message qui parle de tarif passe');
await db.query(`SELECT reapply_to_sit('${S}4')`);
await db.query('SELECT accept_application($1)', [cand.id]);
assert.equal((await db.query('SELECT status FROM applications WHERE id=$1', [cand.id])).rows[0].status, 'accepted', 'le choix du propriétaire marche');

// Réponses d'entraide
for (const bad of [{ status: 'accepted' }, { accepted_at: vieux }, { helpful_count: 9 }, { created_at: vieux }])
  await refuse('small_mission_responses', { mission_id: `${M}1`, responder_id: B, message: 'x', ...bad }, JSON.stringify(bad));
const rep = await ins('small_mission_responses', { mission_id: `${M}1`, responder_id: B, message: 'Je peux', exchange_date: '2027-01-10' });
assert.ok(rep.conversation_id && rep.exchange_date);
assert.equal((await db.query('SELECT 1 FROM messages WHERE conversation_id=$1', [rep.conversation_id])).rows.length, 1, 'un fil, un message');
const force = await ins('small_mission_responses', { mission_id: `${M}2`, responder_id: B, message: 'intrus', conversation_id: FIL });
assert.notEqual(force.conversation_id, FIL);
await db.query(`UPDATE small_mission_responses SET status='withdrawn' WHERE id=$1`, [rep.id]);
await db.query('UPDATE small_mission_responses SET conversation_id=$2, helpful_count=5 WHERE id=$1', [rep.id, FIL]);
await db.query(`UPDATE small_mission_responses SET status='pending', exchange_date='2027-01-12' WHERE id=$1`, [rep.id]);
const relu = (await db.query('SELECT * FROM small_mission_responses WHERE id=$1', [rep.id])).rows[0];
assert.equal(relu.conversation_id, rep.conversation_id);
assert.equal(relu.helpful_count, 0);
assert.equal((await db.query('SELECT 1 FROM messages WHERE conversation_id=$1', [FIL])).rows.length, 0, "rien dans le fil d'autrui");
await db.query('SELECT accept_response($1)', [rep.id]);
assert.equal((await db.query('SELECT accepted_at, helpful_count FROM small_mission_responses WHERE id=$1', [rep.id])).rows[0].helpful_count, 1, 'le serveur garde la main');
await as(A);
assert.equal((await db.query(`UPDATE small_mission_responses SET status='declined' WHERE id=$1 RETURNING status`, [force.id])).rows[0].status, 'declined');
await as(B);

// Avis
for (const bad of [{ published: true }, { moderation_status: 'valide' }, { created_at: vieux }, { review_type: 'annulation' }]) await refuse('reviews', { ...avis, ...bad }, JSON.stringify(bad));
const av = await ins('reviews', { ...avis, comment: 'Très bien', review_type: 'garde', published: false });
await db.query('UPDATE reviews SET created_at=$2, comment=$3 WHERE id=$1', [av.id, vieux, 'Parfait']);
const avr = (await db.query('SELECT * FROM reviews WHERE id=$1', [av.id])).rows[0];
assert.deepEqual([avr.created_at.getTime(), avr.comment], [av.created_at.getTime(), 'Parfait']);
await db.exec(`RESET ROLE; INSERT INTO reviews(sit_id,reviewer_id,reviewee_id,overall_rating,created_at) VALUES ('${S}8','${A}','${B}',5,now()-interval '20 days')`);
assert.equal((await db.query('SELECT publish_stale_reviews() n')).rows[0].n, 1, 'seul le vrai avis ancien paraît');
await as(B);

// Expériences et savoir-faire
for (const v of ['verified', 'rejected']) await refuse('external_experiences', { user_id: B, verification_status: v }, v);
await ins('external_experiences', { user_id: B, summary: 'Deux chats' });
await refuse('skills_library', { label: 'x', first_submitted_by: B, status: 'approved' });
await ins('skills_library', { label: 'x', first_submitted_by: B });

// Serveur
await db.exec('RESET ROLE; SET ROLE service_role');
await ins('applications', { sit_id: `${S}5`, sitter_id: B, status: 'accepted' });
await db.exec('RESET ROLE');
const contrat = JSON.parse(readFileSync('scripts/db/production-contracts.json', 'utf8')).contracts.find((c) => c.migration.startsWith('0272_sec3')).checks[0].sql;
assert.equal((await db.query(contrat)).rows[0].ok, true, 'contrat de production');
await db.close();
console.log('SEC3 : création toujours en attente, fil et dates protégés, parcours habituels intacts.');
