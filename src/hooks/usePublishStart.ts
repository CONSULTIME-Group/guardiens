/** Lot PUBL1 : ce que le choix de départ sait déjà du membre, ses animaux et l'annonce qu'il a commencée. */
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { isTeamWithdrawn } from "@/lib/unpublishReason";
import { petNames } from "@/lib/sitExpress";

export interface PublishStart { pets: string[]; draft: { id: string; start: string | null; end: string | null } | null }

export function usePublishStart(userId: string | undefined, hosts: boolean): PublishStart | null {
  const { data } = useQuery({
    queryKey: ["publish-start", userId], enabled: !!userId && hosts, staleTime: 60_000,
    queryFn: async (): Promise<PublishStart> => {
      const [p, d] = await Promise.all([
        supabase.from("pets").select("name, properties!inner(user_id)").eq("properties.user_id", userId!).limit(10),
        supabase.from("sits").select("id, start_date, end_date, last_unpublished_reason").eq("user_id", userId!).eq("status", "draft").order("created_at", { ascending: false }).limit(5),
      ]);
      // Une lecture en panne laisse la page générale : elle n'annonce rien de faux.
      const draft = d.error ? null : (d.data ?? []).find((s) => !isTeamWithdrawn(s.last_unpublished_reason)) ?? null;
      return { pets: p.error ? [] : petNames(p.data ?? []), draft: draft ? { id: draft.id, start: draft.start_date, end: draft.end_date } : null };
    },
  });
  return data ?? null;
}
