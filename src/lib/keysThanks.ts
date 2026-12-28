/**
 * Lot TDB2 (26/12/2026, « les points, ça charge beaucoup les écrans » de Jérémie) : les points se disent
 * après le geste. On relit le registre et on n'annonce que ce qu'il a réellement ajouté, sinon silence.
 */
import { createElement } from "react";
import { toast } from "sonner";
import { getAppQueryClient } from "@/lib/appQueryClient";
import { supabase } from "@/integrations/supabase/client";
import { nextGradeLine } from "@/lib/keysCarnet";
import { emblemSrc, type MyGrade } from "@/lib/keysGrades";
import { isHomeV2On } from "@/lib/homeV2";

export function thanksCopy(before: number, after: MyGrade): { title: string; text: string } | null {
  const gained = after.points - before;
  if (gained <= 0) return null;
  const n = (x: number) => x.toLocaleString("fr-FR");
  return { title: `+${n(gained)} point${gained > 1 ? "s" : ""}`, text: [`${n(after.points)} points en tout.`, nextGradeLine(after)].filter(Boolean).join(" ") };
}

export async function thankForPoints(userId: string | null | undefined, delayMs = 1500): Promise<boolean> {
  const client = getAppQueryClient();
  if (!userId || !client || !isHomeV2On()) return false;
  const key = ["keys-my-grade", userId];
  const before = client.getQueryData<MyGrade | null>(key);
  if (!before) return false;
  await new Promise((r) => setTimeout(r, delayMs));
  try {
    const { data, error } = await (supabase as any).rpc("keys_my_grade");
    if (error || !data) return false;
    client.setQueryData(key, data);
    const copy = thanksCopy(before.points, data as MyGrade);
    if (!copy) return false;
    const level = Math.max(1, Math.min(6, (data as MyGrade).level || 1));
    toast(copy.title, { description: copy.text, duration: 7000, icon: createElement("img", { src: emblemSrc(level, 48), alt: "", width: 28, height: 28 }) });
    return true;
  } catch {
    return false;
  }
}
