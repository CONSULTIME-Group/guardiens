import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { isSitterProfileIndexable } from "@/lib/sitterProfileIndexability.js";

/**
 * Parmi ces gardiens, ceux dont la fiche est indexable (même règle que la fiche et le
 * sitemap). `null` si une lecture échoue : aucun lien n'est alors marqué.
 */
export async function readIndexableSitterIds(ids: string[]): Promise<string[] | null> {
  const [profiles, sitters, galleries] = await Promise.all([
    supabase.from("public_profiles").select("id, bio, identity_verified, role").in("id", ids),
    supabase.from("public_sitter_profiles").select("user_id, motivation").in("user_id", ids),
    supabase.from("public_sitter_gallery_counts").select("user_id, photo_count").in("user_id", ids),
  ]);
  if (profiles.error || sitters.error || galleries.error) return null;
  const motivation = new Map((sitters.data ?? []).map((s) => [s.user_id, s.motivation]));
  const photos = new Map((galleries.data ?? []).map((g) => [g.user_id, g.photo_count]));
  return (profiles.data ?? [])
    .filter((p) =>
      isSitterProfileIndexable({
        role: p.role,
        bio: p.bio,
        motivation: motivation.get(p.id) ?? null,
        identityVerified: p.identity_verified,
        galleryCount: photos.get(p.id) ?? 0,
      }),
    )
    .map((p) => p.id as string);
}

/**
 * Lot SEO-NI2 : `rel` d'un lien vers une fiche gardien. Une fiche en `noindex` reçoit
 * `nofollow`, les autres restent suivies.
 *
 * La lecture part du serveur seulement : le robot lit le HTML servi, un membre qui navigue
 * n'a pas à la payer. Le navigateur reprend le résultat transmis par le serveur, le premier
 * rendu est donc le même des deux côtés.
 */
export function useSitterLinkRel(ids: string[]): (id: string) => string | undefined {
  const key = [...new Set(ids)].sort();
  const { data } = useQuery({
    queryKey: ["sitter-link-rel", key.join("|")],
    enabled: typeof window === "undefined" && key.length > 0,
    staleTime: 5 * 60 * 1000,
    queryFn: () => readIndexableSitterIds(key),
  });
  return (id) => (data && !data.includes(id) ? "nofollow" : undefined);
}
