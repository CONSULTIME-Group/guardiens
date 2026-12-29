/**
 * Ajouter une ville depuis l'admin. Lot GEN1 (29/12/2026) : le texte vient de
 * données publiques (geo.api.gouv.fr, Insee) et de phrases fixes, sans IA. Une
 * page existante n'est jamais réécrite.
 */
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { requireAdminOrServiceRole } from "../_shared/require-admin.ts";
import { cityPageText, citySlug, nearCommunes, pickCommune, readHousing, type Commune, type Housing } from "../_shared/city-page-text.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};
const USER_AGENT = "GuardiensBot/1.0 (https://guardiens.fr)";
const reply = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

async function getJson<T>(url: string): Promise<T> {
  const res = await fetch(url, { headers: { "User-Agent": USER_AGENT, Accept: "application/json" }, signal: AbortSignal.timeout(20000) });
  if (!res.ok) throw new Error(`HTTP ${res.status} ${new URL(url).hostname}`);
  return await res.json() as T;
}

/** Sans réponse de l'Insee, la section des logements est laissée de côté. */
async function loadHousing(code: string): Promise<Housing | null> {
  try {
    const all = ["BUILD_END", "NRG_SRC", "TSH", "CARPARK", "CARS", "NOR", "L_STAY"].map((d) => `${d}=_T`).join("&");
    const data = await getJson<{ observations?: Parameters<typeof readHousing>[0] }>(`https://api.insee.fr/melodi/data/DS_RP_LOGEMENT_PRINC?GEO=COM-${code}&TIME_PERIOD=2023&RP_MEASURE=DWELLINGS&${all}&maxResult=200`);
    return readHousing(data.observations ?? []);
  } catch (e) {
    console.warn("insee", code, String(e));
    return null;
  }
}

async function loadCover(title: string): Promise<string | null> {
  try {
    const data = await getJson<{ originalimage?: { source?: string }; thumbnail?: { source?: string } }>(`https://fr.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title)}`);
    return data.originalimage?.source ?? data.thumbnail?.source ?? null;
  } catch (e) {
    console.warn("photo", title, String(e));
    return null;
  }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  try {
    const authFail = await requireAdminOrServiceRole(req, corsHeaders);
    if (authFail) return authFail;
    const { city, department } = await req.json() as { city?: string; department?: string };
    if (!city?.trim()) return reply({ error: "Indiquez une ville." }, 400);

    const communes = await getJson<Commune[]>("https://geo.api.gouv.fr/communes?fields=nom,code,population,centre,mairie,departement&limit=40000");
    const { commune, error: unknown } = pickCommune(communes, city.trim(), department?.trim());
    if (!commune) return reply({ error: unknown }, 400);

    const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const { data: pages, error: pagesError } = await supabase.from("seo_city_pages").select("slug, city, department, published");
    if (pagesError) throw pagesError;
    const base = citySlug(commune.nom), dept = commune.departement?.nom ?? null;
    if ((pages ?? []).some((p) => citySlug(p.city) === base && citySlug(p.department ?? "") === citySlug(dept ?? ""))) return reply({ error: `${commune.nom} a déjà sa page.` }, 409);
    // Homonyme déjà servi (Saint-Denis) : le département complète l'adresse.
    const slug = (pages ?? []).some((p) => p.slug === base) ? `${base}-${citySlug(dept ?? commune.code)}` : base;

    const [housing, cover, sitters] = await Promise.all([
      loadHousing(commune.code),
      loadCover(commune.nom),
      supabase.from("profiles").select("id", { count: "exact", head: true }).in("role", ["sitter", "both"]).ilike("city", commune.nom),
    ]);
    if (sitters.error) throw sitters.error;
    const near = nearCommunes(commune, communes, (pages ?? []).filter((p) => p.published));
    const text = cityPageText({ commune, housing, near });
    const [longitude, latitude] = commune.centre?.coordinates ?? [null, null];

    const { data: created, error } = await supabase.from("seo_city_pages").insert({
      ...text,
      city: commune.nom,
      department: dept,
      slug,
      latitude,
      longitude,
      cover_image_url: cover,
      hero_image_alt: cover ? `Vue de ${commune.nom}` : null,
      sitter_count: sitters.count ?? 0,
      active_sits_count: 0,
      // Les compteurs de la nuit décident ensuite de l'index.
      noindex: (sitters.count ?? 0) === 0 || text.content.length < 1000,
      published: true,
    }).select().single();
    if (error) throw error;
    return reply(created);
  } catch (e) {
    console.error("page ville:", e);
    return reply({ error: "La page n'a pas pu être créée. Réessayez dans quelques minutes." }, 500);
  }
});
