/** Lot ACC1 : ce qui tente, le transport et la région rêvée, lus pour la fiche publique. */
import { supabase } from "@/integrations/supabase/client";
import { publicWishes, type PublicWishes } from "@/lib/welcome";

/** Un complément de la fiche : une lecture en échec laisse la fiche entière, sans ces trois lignes. */
export async function loadPublicWishes(userId: string): Promise<PublicWishes | null> {
  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await (supabase.rpc as any)("public_member_wishes", { p_user_id: userId });
    return error ? null : publicWishes(Array.isArray(data) ? data[0] : data);
  } catch {
    return null;
  }
}
