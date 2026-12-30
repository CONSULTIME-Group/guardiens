// Lot FP2 : photos d'un gardien au choix, présence récente sans date, drapeau éteint.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const { PGlite } = await import(process.env.PGLITE_MODULE || "@electric-sql/pglite");

const root = new URL("../", import.meta.url);
const db=new PGlite();
await db.exec(`CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role; CREATE SCHEMA auth;
CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS $$ SELECT nullif(current_setting('t.uid',true),'')::uuid $$; GRANT USAGE ON SCHEMA auth TO anon,authenticated;
CREATE TABLE profiles(id uuid primary key, account_status text default 'active', last_seen_at timestamptz, created_at timestamptz default now());
CREATE TABLE notification_preferences(user_id uuid unique, profile_visibility text default 'all', show_last_seen boolean default true);
CREATE TABLE sitter_gallery(id uuid default gen_random_uuid(), user_id uuid, photo_url text, caption text, created_at timestamptz default now());
CREATE TABLE feature_flags(key text primary key, enabled boolean, description text);
CREATE FUNCTION profile_visible_to_viewer(_s uuid,_v text) RETURNS boolean LANGUAGE sql STABLE AS $$ SELECT CASE coalesce(_v,'all') WHEN 'all' THEN true ELSE auth.uid() IS NOT NULL END $$;`);
const sql=readFileSync(new URL("drizzle/migrations/0288_fp2_fiche.sql", root),"utf8"); assert.equal(sql, readFileSync(new URL("scripts/db/a-appliquer/fp2.sql", root), "utf8"), "les deux exemplaires de la migration sont identiques");
await db.exec(sql);
await db.exec(sql); // rejouable
const A="00000000-0000-4000-8000-00000000000a";
await db.exec(`INSERT INTO profiles(id,last_seen_at) VALUES('${A}',now()-interval '90 days'); INSERT INTO notification_preferences(user_id) VALUES('${A}'); INSERT INTO sitter_gallery(user_id,photo_url) VALUES('${A}','u'); SET ROLE anon;`);
const n=async()=>(await db.query(`SELECT count(*)::int n FROM public.public_sitter_gallery('${A}')`)).rows[0].n, a=async()=>(await db.query(`SELECT public.member_around_lately('${A}') a`)).rows[0].a;
const own=async q=>{await db.exec("RESET ROLE;"+q+";SET ROLE anon;")};
const out=[["sans choix",await n(),0],["absent",await a(),false]];
await own(`UPDATE notification_preferences SET gallery_public=true`); out.push(["choisi",await n(),1]);
await own(`UPDATE notification_preferences SET show_last_seen=false`); out.push(["masque sa connexion",await a(),true]);
await own(`UPDATE notification_preferences SET profile_visibility='members'`); out.push(["profil restreint, photos",await n(),0],["profil restreint, présence",await a(),null]);
await own(`UPDATE notification_preferences SET profile_visibility='all'; UPDATE profiles SET account_status='deleted'`); out.push(["compte fermé",await n(),0]);
await db.exec("RESET ROLE"); out.push(["interrupteur",(await db.query("SELECT enabled FROM feature_flags")).rows[0].enabled,false]);
for (const [name, got, want] of out) assert.equal(got, want, name);
const manifest = JSON.parse(readFileSync(new URL("scripts/db/production-contracts.json", root), "utf8"));
for (const check of manifest.contracts.find((c) => c.migration === "0288_fp2_fiche.sql").checks) {
  assert.equal((await db.query(check.sql)).rows[0].ok, true, check.name);
}
console.log(`FP2 : ${out.length} cas et le contrat de production vérifiés.`);
await db.close();
