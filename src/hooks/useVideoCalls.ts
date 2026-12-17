/**
 * Lot VID1 (17/12/2026) : appels vidéo d'une conversation (table
 * video_calls, lisible par ses deux membres). Relu quand le fil change :
 * une proposition ou une réponse arrive toujours avec un message.
 * Table absente (site publié avant la migration) : liste vide.
 */
import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { VideoCallRow } from "@/lib/videoCall";

export function useVideoCalls(conversationId: string | null | undefined, refreshKey: string) {
  const [calls, setCalls] = useState<VideoCallRow[]>([]);

  const reload = useCallback(async () => {
    if (!conversationId) { setCalls([]); return; }
    const { data, error } = await (supabase as any)
      .from("video_calls")
      .select("id, conversation_id, proposer_id, invitee_id, slot_at, is_now, duration_min, note, status, created_at")
      .eq("conversation_id", conversationId)
      .order("created_at", { ascending: true });
    setCalls(error ? [] : ((data as VideoCallRow[] | null) ?? []));
  }, [conversationId]);

  useEffect(() => { void reload(); }, [reload, refreshKey]);

  // L'état d'une carte dépend de l'heure (salle ouverte, proposition passée) :
  // un rendu par minute suffit.
  const [, setTick] = useState(0);
  useEffect(() => {
    if (calls.length === 0) return;
    const t = window.setInterval(() => setTick((n) => n + 1), 60_000);
    return () => window.clearInterval(t);
  }, [calls.length]);

  return { calls, reload };
}
