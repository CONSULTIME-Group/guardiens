/**
 * Lot CLE7 : accueil de « Les clés » (keys_my_welcome, keys_mark_welcome_seen).
 * Drapeau keys_enabled ouvert, ou compte admin pour la semaine équipe.
 */
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useKeysEnabled } from "@/hooks/useKeysGrades";
import { joinedAfterKeysLaunch, type KeysWelcomeData } from "@/lib/keysLaunch";

/* eslint-disable @typescript-eslint/no-explicit-any */
const db = supabase as unknown as { rpc: (fn: string, args?: Record<string, unknown>) => any };
/* eslint-enable @typescript-eslint/no-explicit-any */

export function useKeysWelcome() {
  const { user } = useAuth();
  const { enabled } = useKeysEnabled();
  const qc = useQueryClient();
  const key = ["keys-welcome", user?.id];
  const query = useQuery({
    queryKey: key,
    enabled: enabled && !!user?.id,
    staleTime: 10 * 60 * 1000,
    refetchOnWindowFocus: false,
    queryFn: async () => {
      const { data: auth } = await supabase.auth.getSession();
      if (joinedAfterKeysLaunch(auth.session?.user.created_at)) return null;
      const { data, error } = await db.rpc("keys_my_welcome");
      if (error || !data || typeof data !== "object") return null;
      return data as KeysWelcomeData;
    },
  });
  const markSeen = useMutation({
    mutationFn: async () => {
      const { error } = await db.rpc("keys_mark_welcome_seen");
      if (error) throw error;
    },
    onMutate: () => {
      qc.setQueryData<KeysWelcomeData | null>(key, (d) => (d ? { ...d, seen_at: d.seen_at ?? new Date().toISOString() } : d));
    },
  });
  return { data: enabled ? query.data ?? null : null, markSeen: () => markSeen.mutate() };
}
