/** Lot PER5, partagé par le lot TDB3 : dire oui, pas ce mois-ci ou un autre jour, depuis tous les blocs de l'accueil. */
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "@/lib/router-compat";
import { perronIdeaKey } from "@/hooks/usePerronIdea";
import { trackHome } from "@/components/home2/parts";
import { joinGroup, sayOtherDay, sayYes } from "@/lib/perronsData";
import { declineIdea } from "@/lib/perronRoomData";
import { refusalText } from "@/lib/perrons";
import type { AskIdea } from "@/lib/perronRoom";
import type { OutingCategory } from "@/lib/outings";

type Answer = { ok: boolean; reason?: string; state?: string; slug?: string };

export function useOutingGestures(space: "owner" | "sitter", onDone?: () => void) {
  const { user } = useAuth();
  const client = useQueryClient();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const reload = () => client.invalidateQueries({ queryKey: perronIdeaKey(user?.id) });
  const act = async (go: () => Promise<Answer>, after?: (r: Answer) => void) => {
    if (busy) return;
    setBusy(true);
    setError(null);
    const r = await go();
    setBusy(false);
    if (!r.ok) { setError(refusalText(r.reason)); return; }
    after?.(r);
    await reload();
    onDone?.();
  };
  const yes = (i: AskIdea) => {
    trackHome(space, "sortie_oui");
    const enter = (r: Answer) => { if ((r.state === "opened" || r.state === "joined") && r.slug) navigate(`/perron/${r.slug}`); };
    if (i.perron) return act(() => joinGroup(i.perron!), enter);
    return act(() => sayYes({ category: i.category as OutingCategory, activity: i.activity, month: i.month }) as Promise<Answer>, enter);
  };
  const decline = (i: AskIdea) => { trackHome(space, "sortie_non"); return act(() => declineIdea(i.activity, i.month)); };
  const otherDay = (i: AskIdea) => {
    trackHome(space, "sortie_autre_jour");
    return act(() => sayOtherDay({ category: i.category as OutingCategory, activity: i.activity, month: i.month }), (r) => { if (r.slug && r.state !== "waiting") navigate(`/perron/${r.slug}`); });
  };
  return { busy, error, yes, decline, otherDay, reload };
}
