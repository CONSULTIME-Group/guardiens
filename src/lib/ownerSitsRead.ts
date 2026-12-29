/**
 * Lot FP1 (29/12/2026) : annonces en ligne d'un propriétaire, sur sa fiche.
 *
 * Un membre connecté lit la table et ses dates exactes. Un visiteur lit la vue
 * public_open_sits, qui rend une période : depuis RGPD2 (09/12/2026) la table
 * lui refuse start_date et end_date, et la section disparaissait sans message.
 * La session se demande au client, jamais au contexte : la fiche peut se
 * charger avant que le contexte connaisse le membre.
 */
import { supabase } from "@/integrations/supabase/client";
import { PERIOD_AS_DATES, PUBLIC_OPEN_SITS, applyOpenPublicSitFilter } from "@/lib/publicOpenSits";

export type OwnerSitRow = {
  id: string;
  slug: string | null;
  title: string | null;
  city: string | null;
  cover_photo_url: string | null;
  start_date: string | null;
  end_date: string | null;
  status: string;
  created_at: string;
  /** Vrai quand les dates sont une période (visiteur) : à afficher par publicSitPeriod. */
  by_period: boolean;
};

export async function readOwnerSits(ownerId: string, from: number, to: number) {
  const { data: auth } = await supabase.auth.getSession();
  const byPeriod = !auth?.session;
  const query = byPeriod
    ? applyOpenPublicSitFilter(
        (supabase as any)
          .from(PUBLIC_OPEN_SITS)
          .select(`id, slug, title, city, cover_photo_url, status, created_at, ${PERIOD_AS_DATES}`, { count: "exact" })
          .eq("user_id", ownerId),
      )
    : (supabase as any)
        .from("sits")
        .select("id, slug, title, city, cover_photo_url, start_date, end_date, status, created_at", { count: "exact" })
        .eq("user_id", ownerId)
        .in("status", ["published"]);
  const { data, error, count } = await (query as any).order("created_at", { ascending: false }).range(from, to);
  const rows = ((data ?? []) as Omit<OwnerSitRow, "by_period">[]).map((row) => ({ ...row, by_period: byPeriod }));
  return { data: rows as OwnerSitRow[], error, count: (count ?? null) as number | null };
}
