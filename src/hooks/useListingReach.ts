/**
 * Lot ANN8 : gardiens encore à prévenir autour des annonces à diffuser
 * (send-listing-proximity, aperçu avec reach: true, lecture seule : une fonction
 * plus ancienne répond un simple aperçu, jamais un envoi). Deux calculs à la
 * fois, gardés dix minutes. Une réponse inconnue laisse le bouton « Diffuser l'annonce ».
 */
import { useCallback, useEffect, useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { ListingReach } from "@/lib/admin/listingBoard";

const TTL = 10 * 60_000;
const cache = new Map<string, { at: number; reach: ListingReach }>();

async function readReach(sitId: string): Promise<ListingReach | null> {
  const { data, error } = await supabase.functions.invoke("send-listing-proximity", { body: { mode: "preview", reach: true, sit_id: sitId } });
  if (error) {
    let text = error.message ?? "";
    try { text = (await (error as { context?: Response }).context?.json())?.error ?? text; } catch { /* message générique */ }
    return /coordonn/i.test(text) ? { tiers: [], national: null, noPlace: true } : null;
  }
  // Fonction pas encore redéployée : elle répond un aperçu, sans paliers.
  return Array.isArray((data as any)?.tiers) ? { tiers: (data as any).tiers, national: (data as any).national ?? null } : null;
}

export function useListingReach(ids: string[]) {
  const [, redraw] = useState(0);
  const asked = useRef(new Set<string>());
  const alive = useRef(true);
  useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);
  const key = ids.join();
  useEffect(() => {
    const queue = key.split(",").filter((id) => id && !asked.current.has(id) && !(cache.has(id) && Date.now() - cache.get(id)!.at < TTL));
    queue.forEach((id) => asked.current.add(id));
    const run = async () => {
      for (let id = queue.shift(); id && alive.current; id = queue.shift()) {
        const reach = await readReach(id).catch(() => null);
        if (reach) cache.set(id, { at: Date.now(), reach });
        if (alive.current) redraw((n) => n + 1);
      }
    };
    void run();
    void run();
  }, [key]);
  const forget = useCallback((id: string) => { cache.delete(id); asked.current.delete(id); }, []);
  const byId: Record<string, ListingReach> = {};
  for (const id of ids) { const c = cache.get(id); if (c) byId[id] = c.reach; }
  return { byId, forget };
}
