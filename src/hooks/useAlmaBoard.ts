/** Lot ALM1 : lecture d'admin_alma_board et gestes de l'équipe sur les réponses d'Alma. */
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { reportAdminReadError } from "@/lib/admin/readError";
import { normalizeAlmaBoard, type AlmaPeriod } from "@/lib/admin/almaBoard";

export const ALMA_BOARD_KEY = ["admin-alma-board"];

export function useAlmaBoard(days: AlmaPeriod) {
  return useQuery({
    queryKey: [...ALMA_BOARD_KEY, days],
    staleTime: 60_000,
    queryFn: async () => {
      const { data, error } = await (supabase.rpc as any)("admin_alma_board", { p_days: days });
      if (error) { reportAdminReadError("Alma", error); throw error; }
      return normalizeAlmaBoard(data);
    },
  });
}

export interface CorrectionInput { id: string | null; question: string; triggers: string[]; answer: string; path: string | null; active: boolean; conversationId?: string | null }

export function useAlmaGestures() {
  const qc = useQueryClient();
  const call = async (fn: string, args: Record<string, unknown>): Promise<boolean> => {
    const { error } = await (supabase.rpc as any)(fn, args);
    if (error) { toast.error("Enregistrement impossible, réessayez."); return false; }
    await qc.invalidateQueries({ queryKey: ALMA_BOARD_KEY });
    return true;
  };
  return {
    review: (id: string, verdict: "juste" | "fausse" | null) => call("admin_review_alma_answer", { p_conversation: id, p_verdict: verdict }),
    save: (c: CorrectionInput) => call("admin_save_alma_correction", {
      p_id: c.id, p_question: c.question, p_triggers: c.triggers, p_answer: c.answer, p_path: c.path, p_active: c.active, p_conversation: c.conversationId ?? null,
    }),
    refresh: () => qc.invalidateQueries({ queryKey: ALMA_BOARD_KEY }),
  };
}
