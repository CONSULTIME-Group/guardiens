/** Lot BLK1 (30/12/2026) : bloquer un membre. Les règles tiennent en base (scripts/db/a-appliquer/blk1.sql). */
import { supabase } from "@/integrations/supabase/client";
import { outingDateLabel } from "@/lib/outings";

export interface SharedWithMember {
  sit: { id: string; title: string | null; end_date: string | null } | null;
  groups: { id: string; title: string }[];
  outings: { id: string; title: string; starts_at: string; mine: boolean }[];
}
export interface BlockedMember {
  id: string;
  blocked_id: string;
  first_name: string | null;
  avatar_url: string | null;
}

const db = supabase as unknown as { rpc: (name: string, args?: Record<string, unknown>) => PromiseLike<{ data: unknown; error: { message: string } | null }> };

export async function fetchShared(userId: string): Promise<SharedWithMember | null> {
  const { data, error } = await db.rpc("shared_with_member", { p_user: userId });
  return error ? null : (data as SharedWithMember);
}

export async function blockMember(userId: string, leave: boolean): Promise<{ ok: boolean; already?: boolean }> {
  const { data, error } = await db.rpc("block_member", { p_user: userId, p_leave: leave });
  return error ? { ok: false } : (data as { ok: boolean; already?: boolean });
}

export async function fetchBlockedMembers(): Promise<{ rows: BlockedMember[]; failed: boolean }> {
  const { data, error } = await db.rpc("my_blocked_members");
  return { rows: (data ?? []) as BlockedMember[], failed: !!error };
}

/** La base refuse un envoi entre deux personnes dont l'une a bloqué l'autre. */
export const isMemberUnavailable = (error: { message?: string } | null | undefined): boolean => !!error?.message?.includes("MEMBER_UNAVAILABLE");
export const MEMBER_UNAVAILABLE_TEXT = "Ce membre est indisponible pour le moment.";

/** Ce que « Je quitte » change, une ligne par sortie ou par groupe. */
export function leaveLines(shared: SharedWithMember | null, name: string): string[] {
  if (!shared) return [];
  return [
    ...shared.groups.map((g) => `${g.title} : vous quittez le groupe.`),
    ...shared.outings.map((o) => `${o.title}, ${outingDateLabel(o.starts_at).toLowerCase()} : ${o.mine ? `la place de ${name} se libère.` : "vous libérez votre place."}`),
  ];
}
