import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const {PGlite}=await import(process.env.PGLITE_MODULE||'@electric-sql/pglite');
const db=new PGlite();const root=new URL('../',import.meta.url);const passed=[];
const mig=readFileSync(new URL('drizzle/migrations/0237_adm23_attente_reponse.sql',root),'utf8');
const A='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',S='bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',P='cccccccc-cccc-4ccc-8ccc-cccccccccccc';
await db.exec(`CREATE ROLE anon;CREATE ROLE authenticated;CREATE ROLE service_role;
CREATE SCHEMA auth;
CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql AS $$ SELECT NULLIF(current_setting('test.uid',true),'')::uuid $$;
CREATE FUNCTION public.has_role(u uuid, r text) RETURNS boolean LANGUAGE sql AS $$ SELECT u IS NOT NULL $$;
CREATE TABLE profiles(id uuid PRIMARY KEY);
INSERT INTO profiles VALUES('${A}');
CREATE TABLE admin_signals(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),signal_type text NOT NULL,severity text NOT NULL DEFAULT 'warning',entity_type text NOT NULL,entity_id uuid NOT NULL,detected_at timestamptz DEFAULT now(),resolved_at timestamptz,metadata jsonb NOT NULL DEFAULT '{}',action_taken text,admin_id uuid);
CREATE TABLE sits(id uuid PRIMARY KEY,start_date date);
CREATE TABLE applications(id uuid PRIMARY KEY,sit_id uuid);
CREATE FUNCTION public.admin_work_list() RETURNS jsonb LANGUAGE plpgsql AS $f$
DECLARE v_signals jsonb := '[]'::jsonb;
BEGIN
  RETURN jsonb_build_object(
    'signals', v_signals,
    'sits', '[]'::jsonb
  );
END;
$f$;`);
await db.exec(mig);await db.exec(mig);passed.push('migration rejouable');
const ins=(type,ent,id)=>db.exec(`INSERT INTO admin_signals(signal_type,entity_type,entity_id,metadata) VALUES('${type}','${ent}','${id}','{"sit_id":"${S}"}')`);
const count=async(type)=>Number((await db.query(`SELECT count(*) c FROM admin_signals WHERE signal_type='${type}'`)).rows[0].c);
await db.exec(`INSERT INTO sits VALUES('${S}',current_date+20);INSERT INTO applications VALUES('${P}','${S}')`);
// geste humain puis recréation par le détecteur
await ins('pending_application','application',P);
await db.exec(`UPDATE admin_signals SET resolved_at=now(),action_taken='owner_written',admin_id='${A}'`);
await ins('pending_application','application',P);
assert.equal(await count('pending_application'),1);passed.push('un geste humain empêche la recréation pendant 72 h');
const w=(await db.query('SELECT (admin_work_list()->\'waiting\') w')).rows[0].w;
assert.equal(w.length,1);assert.equal(w[0].gesture,'owner_written');passed.push('admin_work_list rend la ligne en attente');
// annuler (rouvrir) retire le silence
await db.exec(`UPDATE admin_signals SET resolved_at=NULL,action_taken=NULL,admin_id=NULL`);
assert.equal(Number((await db.query('SELECT count(*) c FROM admin_signal_snoozes')).rows[0].c),0);passed.push('rouvrir retire le silence');
// fermeture automatique : pas de silence
await db.exec(`UPDATE admin_signals SET resolved_at=now(),action_taken='auto_resolved'`);
assert.equal(Number((await db.query('SELECT count(*) c FROM admin_signal_snoozes')).rows[0].c),0);passed.push('une fermeture automatique ne pose aucun silence');
await db.exec(`UPDATE admin_signals SET resolved_at=NULL,action_taken=NULL,admin_id=NULL`);
await db.exec(`UPDATE admin_signals SET resolved_at=now(),action_taken='auto_resolved_sit_started'`);
assert.equal(Number((await db.query('SELECT count(*) c FROM admin_signal_snoozes')).rows[0].c),0);passed.push('auto_resolved_sit_started ne pose aucun silence');
await db.exec(`UPDATE admin_signals SET resolved_at=NULL,action_taken=NULL,admin_id=NULL`);
await db.exec(`UPDATE admin_signals SET resolved_at=now(),action_taken='resolved_sit_group',admin_id='${A}'`);
assert.equal(Number((await db.query('SELECT count(*) c FROM admin_signal_snoozes')).rows[0].c),1);passed.push('Annonce traitée (resolved_sit_group) pose le silence');
await db.exec(`DELETE FROM admin_signal_snoozes`);
// silence expiré
await db.exec(`DELETE FROM admin_signals`);
await db.exec(`INSERT INTO admin_signal_snoozes(signal_type,entity_id,entity_type,gesture,snoozed_until) VALUES('no_applications','${S}','sit','dismissed',now()-interval '1 minute')`);
await ins('no_applications','sit',S);
assert.equal(await count('no_applications'),1);passed.push('silence expiré : le signal revient');
// départ dans moins de 48 h : le signal revient malgré le silence
await db.exec(`DELETE FROM admin_signals;DELETE FROM admin_signal_snoozes;UPDATE sits SET start_date=current_date+1`);
await db.exec(`INSERT INTO admin_signal_snoozes(signal_type,entity_id,entity_type,gesture,snoozed_until) VALUES('no_applications','${S}','sit','dismissed',now()+interval '2 days')`);
await ins('no_applications','sit',S);
assert.equal(await count('no_applications'),1);passed.push('départ sous 48 h : le signal revient');
// reporter
await db.exec(`DELETE FROM admin_signals;DELETE FROM admin_signal_snoozes;UPDATE sits SET start_date=current_date+20`);
await ins('stale_draft','sit',S);
await db.exec(`SET test.uid='${A}'`);
const n=(await db.query(`SELECT admin_snooze_signals(ARRAY(SELECT id FROM admin_signals),7) n`)).rows[0].n;
assert.equal(n,1);
const d=(await db.query(`SELECT extract(day from snoozed_until-now())::int d FROM admin_signal_snoozes`)).rows[0].d;
assert.ok(d>=6);passed.push('Reporter 7 jours ferme et pose le silence');
await assert.rejects(db.query(`SELECT admin_snooze_signals(ARRAY[]::uuid[],5)`));passed.push('Reporter refuse une durée autre que 3 ou 7');
console.log(passed.map(p=>'ok - '+p).join('\n'));
