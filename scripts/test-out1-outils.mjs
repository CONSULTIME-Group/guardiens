// Test SQL du lot OUT1 (23/12/2026) : compétences proposées dans la file, état des outils réservé à l'équipe.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const { PGlite } = await import(process.env.PGLITE_MODULE || '@electric-sql/pglite');
const db = new PGlite();
await db.exec(`
  CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role; CREATE SCHEMA auth;
  CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS $$ SELECT nullif(current_setting('fixture.uid', true), '')::uuid $$;
  CREATE TYPE public.app_role AS ENUM ('admin', 'user');
  CREATE TABLE public.user_roles(user_id uuid, role public.app_role);
  CREATE FUNCTION public.has_role(_user_id uuid, _role public.app_role) RETURNS boolean LANGUAGE sql STABLE AS $$ SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role) $$;
  CREATE TABLE public.sitter_profiles(competences text[]); CREATE TABLE public.owner_profiles(competences text[]);
  CREATE TABLE public.competences_validees(label text);
  CREATE TABLE public.skills_library(status text, created_at timestamptz DEFAULT now());
  CREATE TABLE public.reports(status text, created_at timestamptz DEFAULT now());
  CREATE TABLE public.guide_requests(status text, created_at timestamptz DEFAULT now());
  CREATE TABLE public.profiles(identity_verification_status text);
  CREATE TABLE public.reviews(published boolean); CREATE TABLE public.external_experiences(verification_status text);
  CREATE TABLE public.account_deletion_requests(status text);
  CREATE TABLE public.mass_emails(status text, created_at timestamptz); CREATE TABLE public.user_journeys(status text);
  CREATE TABLE public.suppressed_emails(email text);
  CREATE TABLE public.email_send_log(id uuid DEFAULT gen_random_uuid(), message_id text, status text, created_at timestamptz DEFAULT now());
  CREATE TABLE public.city_guides(published boolean); CREATE TABLE public.articles(published boolean, slug text); CREATE TABLE public.redirects(scope text, slug_from text);
  CREATE TABLE public.seo_city_pages(published boolean, slug text); CREATE TABLE public.seo_department_pages(published boolean);
  CREATE TABLE public.breed_profiles(id int); CREATE TABLE public.animal_associations(status text); CREATE TABLE public.faq_entries(published boolean);
  CREATE TABLE public.messages(conversation_id int, sender_id int, is_system boolean DEFAULT false, created_at timestamptz DEFAULT now());
  CREATE FUNCTION public.admin_human_queues() RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $f$
    SELECT jsonb_build_array(
      (SELECT jsonb_build_object('key', 'reports', 'count', count(*), 'oldest', min(created_at)) FROM reports WHERE status IN ('new', 'in_progress')),
      (SELECT jsonb_build_object('key', 'skills', 'count', count(*), 'oldest', min(created_at)) FROM skills_library WHERE status = 'pending'),
      (SELECT jsonb_build_object('key', 'guideRequests', 'count', count(*), 'oldest', min(created_at)) FROM guide_requests WHERE status = 'pending'),
      (SELECT jsonb_build_object('key', 'errorsOld', 'count', 4, 'oldest', NULL)));
  $f$;
  REVOKE ALL ON FUNCTION public.admin_human_queues() FROM PUBLIC; GRANT EXECUTE ON FUNCTION public.admin_human_queues() TO service_role;
  INSERT INTO sitter_profiles VALUES (ARRAY['Tonte','Nourrir','']), (ARRAY['Nourrir']), (NULL);
  INSERT INTO owner_profiles VALUES (ARRAY['Nourrir','Bien-être']);
  INSERT INTO competences_validees VALUES ('Tonte');
  INSERT INTO skills_library(status) VALUES ('approved'); INSERT INTO guide_requests(status) VALUES ('pending'), ('created');
  INSERT INTO reports(status) VALUES ('resolved'), ('resolved');
  INSERT INTO mass_emails VALUES ('paused','2026-07-10'), ('paused','2026-07-20'), ('done','2026-01-01');
  INSERT INTO email_send_log(message_id, status) VALUES ('a','pending'), ('a','sent'), ('b','failed'), ('b','sent'), ('c','failed'), (NULL,'sent');
  INSERT INTO email_send_log(message_id, status, created_at) VALUES ('old','sent', now() - interval '9 days');
  INSERT INTO messages(conversation_id, sender_id) VALUES (1,1),(1,2),(2,1); INSERT INTO messages VALUES (2,3,true,now()), (3,1,false,now()-interval '40 days');
  INSERT INTO animal_associations VALUES ('published'), ('draft'); INSERT INTO articles VALUES (true,'a'),(true,'vieux'),(false,'b');
  INSERT INTO seo_city_pages VALUES (true,'lyon'),(true,'papeete'); INSERT INTO redirects VALUES ('article','vieux'),('city','papeete'),('article','lyon');
`);
const sql = readFileSync(new URL('../drizzle/migrations/0255_out1_outils.sql', import.meta.url), 'utf8');
assert.equal(readFileSync(new URL('./db/a-appliquer/out1.sql', import.meta.url), 'utf8'), sql);
await db.exec(sql); await db.exec(sql);
// OUT1b : une page redirigée ne compte plus comme en ligne.
const served = readFileSync(new URL('../drizzle/migrations/0256_out1b_pages_servies.sql', import.meta.url), 'utf8');
assert.equal(readFileSync(new URL('./db/a-appliquer/out1b.sql', import.meta.url), 'utf8'), served);
await db.exec(served); await db.exec(served);
const one = async (q, p = []) => (await db.query(q, p)).rows[0];
const queue = Object.fromEntries((await one('SELECT public.admin_human_queues() r')).r.map((q) => [q.key, q.count]));
assert.deepEqual(queue, { reports: 0, skills: 2, guideRequests: 1, errorsOld: 4 });
await db.exec(`INSERT INTO skills_library(status) VALUES ('pending')`);
assert.equal((await one('SELECT public.admin_human_queues() r')).r.find((q) => q.key === 'skills').count, 3);
const can = async (role, fn) => (await one('SELECT has_function_privilege($1,$2,$3) p', [role, `public.${fn}()`, 'EXECUTE'])).p;
assert.deepEqual([await can('authenticated', 'admin_human_queues'), await can('service_role', 'admin_human_queues')], [false, true]);
assert.deepEqual([await can('anon', 'admin_tools_summary'), await can('authenticated', 'admin_tools_summary')], [false, true]);
const read = async () => (await one('SELECT public.admin_tools_summary() r')).r;
await assert.rejects(read(), /ADMIN_ONLY/);
const id = '00000000-0000-0000-0000-000000000099';
await db.query(`INSERT INTO public.user_roles VALUES ($1, 'admin')`, [id]); await db.query(`SELECT set_config('fixture.uid', $1, false)`, [id]);
const r = await read();
assert.deepEqual(r.waiting, { reports: 0, skills: 3, guideRequests: 1 });
assert.deepEqual(r.emails, { sent: 3, failed: 1 });
assert.deepEqual(r.talks, { started: 2, answered: 1 });
assert.deepEqual([r.reports_done, r.paused_campaigns, r.associations, r.articles, r.cities], [2, 2, 1, 1, 1]);
assert.ok(String(r.paused_since).startsWith('2026-07-10'));
await db.close();
console.log('OUT1 : compétences proposées comptées, résumé des outils réservé à l\'équipe.');
