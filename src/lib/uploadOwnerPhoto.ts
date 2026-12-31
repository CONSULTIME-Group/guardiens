import { supabase } from "@/integrations/supabase/client";

/** Ajoute l'URL au logement du propriétaire, en créant la ligne si besoin. */
export async function appendPropertyPhoto(userId: string, url: string): Promise<void> {
  const { data: prop, error } = await supabase
    .from("properties")
    .select("id, photos, cover_photo_url")
    .eq("user_id", userId)
    .limit(1)
    .maybeSingle();
  if (error) throw error;

  if (!prop) {
    const { error: insErr } = await supabase
      .from("properties")
      .insert({ user_id: userId, photos: [url], cover_photo_url: url });
    if (insErr) throw insErr;
    return;
  }

  const current = Array.isArray(prop.photos) ? (prop.photos as string[]) : [];
  if (current.includes(url)) return;

  const { error: updErr } = await supabase
    .from("properties")
    .update({
      photos: [...current, url],
      cover_photo_url: prop.cover_photo_url || url,
    })
    .eq("id", prop.id);
  if (updErr) throw updErr;
}
