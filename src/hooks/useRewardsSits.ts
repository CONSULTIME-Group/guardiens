/**
 * Lot CLE16 : ce que les gardes du membre changent sur le centre de récompenses. Une garde finie dont il
 * doit encore donner l'avis passe en tête ; une annonce en ligne change le prochain pas d'un propriétaire.
 * Mêmes lectures partagées et même règle de rappel (90 jours) que les deux tableaux de bord.
 */
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { publicProfilesLoader } from "@/lib/batchedReads";
import { fetchMyApplicationsIndex, fetchMySitsFull } from "@/lib/dashboardShared";
import type { HomeReview } from "@/lib/firstKey";
import { formatFirstName } from "@/lib/formatFirstName";
import { reviewReminderDue } from "@/lib/reviewEligibility";
import type { Space } from "@/lib/rewardsStep";

export interface RewardsSits { review: HomeReview | null; liveSitId: string | null }
interface Row { id: string; status: string; start_date: string | null; end_date: string | null; cancelled_at?: string | null; user_id: string; applications?: Array<{ status: string; sitter_id: string }> }

export async function readRewardsSits(userId: string, space: Space): Promise<RewardsSits> {
  const now = new Date();
  let done: Array<{ sit: Row; other: string }>;
  let liveSitId: string | null = null;
  if (space === "owner") {
    const sits = (await fetchMySitsFull(userId)) as Row[];
    const today = now.toISOString().slice(0, 10);
    liveSitId = sits.find((s) => s.status === "published" && (!s.start_date || s.start_date >= today))?.id ?? null;
    done = sits.flatMap((sit) => {
      const other = (sit.applications ?? []).find((a) => a.status === "accepted")?.sitter_id;
      return other && reviewReminderDue(sit, now) ? [{ sit, other }] : [];
    });
  } else {
    const apps = await fetchMyApplicationsIndex(userId);
    done = apps.flatMap((a) => (a.status === "accepted" && a.sit && reviewReminderDue(a.sit, now) ? [{ sit: a.sit as Row, other: a.sit.user_id as string }] : []));
  }
  if (!done.length) return { review: null, liveSitId };
  const { data, error } = await supabase.from("reviews").select("sit_id").eq("reviewer_id", userId).in("sit_id", done.map((d) => d.sit.id));
  // Avis déjà laissés illisibles : aucun rappel, plutôt qu'un rappel faux.
  if (error) return { review: null, liveSitId };
  const written = new Set((data ?? []).map((r) => r.sit_id));
  const last = done.filter((d) => !written.has(d.sit.id)).sort((a, b) => String(b.sit.end_date).localeCompare(String(a.sit.end_date)))[0];
  if (!last) return { review: null, liveSitId };
  const who = await publicProfilesLoader.rows([last.other]);
  const name = formatFirstName((who.data?.[0] as { first_name?: string | null } | undefined)?.first_name) || null;
  return { review: { name, sitId: last.sit.id, leads: false }, liveSitId };
}

export function useRewardsSits(userId: string | undefined, space: Space): RewardsSits & { loading: boolean } {
  const { data, isLoading } = useQuery({
    queryKey: ["rewards-sits", userId, space],
    enabled: !!userId,
    staleTime: 60 * 1000,
    retry: 1,
    queryFn: () => readRewardsSits(userId!, space),
  });
  return { review: data?.review ?? null, liveSitId: data?.liveSitId ?? null, loading: isLoading };
}
