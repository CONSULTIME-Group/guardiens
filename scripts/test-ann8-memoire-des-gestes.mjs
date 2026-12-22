import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const {PGlite}=await import(process.env.PGLITE_MODULE||'@electric-sql/pglite');
const db=new PGlite();const root=new URL('../',import.meta.url);const passed=[];
const read=(f)=>readFileSync(new URL('drizzle/migrations/'+f,root),'utf8');
const id=(c)=>`${c.repeat(8)}-${c.repeat(4)}-4${c.repeat(3)}-8${c.repeat(3)}-${c.repeat(12)}`;
const A=id('a'),O=id('b'),G1=id('c'),G2=id('d'),S=id('e'),P1=id('1'),P2=id('2'),C1=id('3'),C2=id('4'),M=id('5');
await db.exec(`CREATE ROLE anon;CREATE ROLE authenticated;CREATE ROLE service_role;
CREATE SCHEMA auth;
CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql AS $$ SELECT NULLIF(current_setting('test.uid',true),'')::uuid $$;
CREATE FUNCTION public.has_role(u uuid, r text) RETURNS boolean LANGUAGE sql AS $$ SELECT u = '${A}' $$;
CREATE TABLE profiles(id uuid PRIMARY KEY,first_name text);
INSERT INTO profiles VALUES('${A}','Jérémie'),('${O}','Laurence'),('${G1}','Marie'),('${G2}','Paul');
CREATE TABLE sits(id uuid PRIMARY KEY,user_id uuid,city text,status text,start_date date,end_date date,published_at timestamptz);
CREATE TABLE applications(id uuid PRIMARY KEY,sit_id uuid,sitter_id uuid,status text,created_at timestamptz);
CREATE TABLE conversations(id uuid PRIMARY KEY,sit_id uuid,sitter_id uuid);
CREATE TABLE messages(id uuid DEFAULT gen_random_uuid(),conversation_id uuid,sender_id uuid,is_system boolean,created_at timestamptz);
CREATE TABLE mass_emails(id uuid PRIMARY KEY,segment text,filters jsonb,created_at timestamptz DEFAULT now(),sent_by uuid);
CREATE TABLE mass_email_sends(mass_email_id uuid,status text);
CREATE TABLE admin_message_logs(admin_id uuid,recipient_id uuid,content text,sent_at timestamptz);
CREATE TABLE admin_signals(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),signal_type text NOT NULL,severity text NOT NULL DEFAULT 'warning',entity_type text NOT NULL,entity_id uuid NOT NULL,detected_at timestamptz DEFAULT now(),resolved_at timestamptz,metadata jsonb NOT NULL DEFAULT '{}',action_taken text,admin_id uuid);
CREATE FUNCTION public.admin_work_list() RETURNS jsonb LANGUAGE plpgsql AS $f$
DECLARE v_signals jsonb := '[]'::jsonb;
BEGIN
  RETURN jsonb_build_object(
    'signals', v_signals,
    'sits', '[]'::jsonb
  );
END;
$f$;
CREATE FUNCTION public.admin_human_queues() RETURNS jsonb LANGUAGE sql STABLE AS $f$
  SELECT jsonb_build_array(
    (SELECT jsonb_build_object('key', 'startedWaiting', 'count', count(DISTINCT s.id), 'oldest', min(a.created_at))
       FROM sits s
       JOIN applications a ON a.sit_id = s.id
       WHERE s.status = 'published'
         AND s.start_date::date < (now() AT TIME ZONE 'Europe/Paris')::date
         AND a.status IN ('pending', 'viewed', 'discussing')),
    '{}'::jsonb
  );
$f$;
INSERT INTO sits VALUES('${S}','${O}','Lyon','published',current_date+30,current_date+40,now()-interval '40 days');
INSERT INTO applications VALUES('${P1}','${S}','${G1}','viewed',now()-interval '30 days'),('${P2}','${S}','${G2}','discussing',now()-interval '20 days');
INSERT INTO conversations VALUES('${C1}','${S}','${G1}'),('${C2}','${S}','${G2}');
INSERT INTO messages(conversation_id,sender_id,is_system,created_at) VALUES('${C1}','${G1}',false,now()-interval '30 days'),('${C2}','${G2}',false,now()-interval '20 days'),('${C2}','${O}',false,now()-interval '2 days');
INSERT INTO admin_message_logs VALUES('${A}','${G1}','Votre candidature pour la garde à Lyon est bien arrivée.',now()-interval '2 days');`);
await db.exec(read('0237_adm23_attente_reponse.sql'));
const mig=read('0243_ann8_memoire_des_gestes.sql');
await db.exec(mig);await db.exec(mig);passed.push('migration rejouable');
await db.exec(`SET test.uid='${A}'`);
const follow=async()=>(await db.query(`SELECT * FROM admin_listings_follow(ARRAY['${S}']::uuid[])`)).rows[0];
let f=await follow();
assert.equal(f.waiting_count,1);assert.equal(f.discussing_count,1);passed.push('un propriétaire qui a répondu ne fait plus attendre son candidat');
assert.equal(f.gesture_kind,'candidates_notified');assert.deepEqual(f.gesture_names,['Marie']);assert.deepEqual(f.to_notify_ids,[]);passed.push('candidat prévenu à la main repris, une seule fois');
await db.exec(`INSERT INTO messages(conversation_id,sender_id,is_system,created_at) VALUES('${C2}','${G2}',false,now()-interval '1 day')`);
f=await follow();assert.equal(f.waiting_count,2);assert.deepEqual(f.to_notify_ids,[G2]);
assert.ok(Math.abs(new Date(f.newest_waiting_at)-(Date.now()-864e5))<6e4);passed.push('le gardien reprend la parole : il attend depuis ce message');
// diffusion sans destinataire
await db.exec(`INSERT INTO mass_emails VALUES('${M}','listing_proximity','{"sit_id":"${S}"}',now(),'${A}');INSERT INTO mass_email_sends VALUES('${M}','skipped')`);
assert.equal((await follow()).gesture_kind,'candidates_notified');
await db.exec(`INSERT INTO mass_email_sends VALUES('${M}','sent')`);
f=await follow();assert.equal(f.gesture_kind,'broadcast_sent');assert.equal(f.gesture_count,1);passed.push('une diffusion compte dès un gardien touché, jamais à zéro');
// retours
const ret=async(at,start)=>new Date((await db.query(`SELECT admin_gesture_return_at('${at}'::timestamptz,${start?`'${start}'::date`:'NULL'}) r`)).rows[0].r).toISOString();
assert.equal(await ret('2026-12-22T09:00:00Z',null),'2026-12-25T09:00:00.000Z');
assert.equal(await ret('2026-12-22T09:00:00Z','2027-01-20'),'2026-12-25T09:00:00.000Z');
assert.equal(await ret('2026-12-22T03:00:00Z','2026-12-24'),'2026-12-23T07:00:00.000Z');
assert.equal(await ret('2026-12-23T09:00:00Z','2026-12-24'),'2026-12-24T09:00:00.000Z');
assert.equal(await ret('2026-12-22T09:00:00Z','2026-12-12'),'2026-12-25T09:00:00.000Z');passed.push('retour : 72 h, la veille du départ, 24 h à la veille, 72 h une fois commencée');
// geste : ferme les signaux de l'annonce et garde le silence même à deux jours du départ
await db.exec(`UPDATE sits SET start_date=(now() AT TIME ZONE 'Europe/Paris')::date+2`);
const sig=(t,e,i)=>db.exec(`INSERT INTO admin_signals(signal_type,entity_type,entity_id) VALUES('${t}','${e}','${i}')`);
const open=async()=>Number((await db.query(`SELECT count(*) c FROM admin_signals WHERE resolved_at IS NULL`)).rows[0].c);
await sig('pending_application','application',P1);await sig('pending_application','application',P2);
let n=(await db.query(`SELECT admin_log_listing_gesture('${S}','candidates_notified',ARRAY['${G2}']::uuid[]) n`)).rows[0].n;
assert.equal(n,1);assert.equal(await open(),1);passed.push('prévenir un candidat ferme son signal, pas celui des autres');
await db.query(`SELECT admin_log_listing_gesture('${S}','owner_written')`);assert.equal(await open(),0);
await sig('pending_application','application',P1);assert.equal(await open(),0);passed.push('à deux jours du départ, la ligne traitée ne revient plus aussitôt');
// reporter garde la remontée
await db.exec(`UPDATE admin_signal_snoozes SET gesture='snoozed'`);await sig('pending_application','application',P1);
assert.equal(await open(),1);passed.push('« Reporter » laisse revenir une ligne à deux jours du départ');
// gardes commencées
await db.exec(`UPDATE sits SET start_date=current_date-3`);
const q=async()=>(await db.query(`SELECT admin_human_queues()->0 q`)).rows[0].q;
assert.equal((await q()).count,1);
await db.exec(`INSERT INTO messages(conversation_id,sender_id,is_system,created_at) VALUES('${C1}','${O}',false,now()),('${C2}','${O}',false,now())`);
assert.equal((await q()).count,0);passed.push('garde commencée : comptée seulement si un candidat attend vraiment');
await db.exec(`SET test.uid='${O}'`);
await assert.rejects(follow());await assert.rejects(db.query(`SELECT admin_log_listing_gesture('${S}','shared')`));passed.push('réservé aux admins');
console.log(passed.map(p=>'ok - '+p).join('\n'));
