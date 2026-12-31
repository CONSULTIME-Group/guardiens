/** Lot PER5 : la proposition de sortie du tableau de bord, lue une fois pour tous les blocs qui en dépendent. */
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";
import { usePerronsEnabled } from "@/hooks/usePerronsEnabled";
import { fetchIdea } from "@/lib/perronRoomData";
import { ideaShows, type Idea } from "@/lib/perronRoom";

export const perronIdeaKey = (userId: string | null | undefined) => ["perron-idea", userId ?? null];

export function usePerronIdea(): { idea: Idea | null; shown: boolean; pending: boolean; waitsForMe: boolean } {
  const { user } = useAuth();
  const { enabled, loading } = usePerronsEnabled();
  const on = enabled && !!user?.id;
  const { data, isPending } = useQuery({ queryKey: perronIdeaKey(user?.id), queryFn: fetchIdea, enabled: on, staleTime: 60_000 });
  const idea = on ? data ?? null : null;
  return { idea, shown: ideaShows(idea), pending: loading || (on && isPending), waitsForMe: idea?.state === "room" && idea.needs_me };
}
