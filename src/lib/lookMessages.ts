/**
 * Lot LIS7 (14/12/2026, maquette « Messages · après » du canevas v5) : ordre et contexte
 * d'une conversation dans la liste du téléphone, allure « pinceau ».
 */
export const LOOK_MESSAGES_FIRST = 10;

type ConvLike = {
  unread_count: number;
  last_message?: { created_at?: string | null } | null;
  sit_id?: string | null;
  sit?: { title?: string | null } | null;
  small_mission_id?: string | null;
  small_mission?: { title?: string | null } | null;
};

/** Les réponses qui attendent d'abord, puis la plus récente en tête. */
export function lookConversationOrder<T extends ConvLike>(convs: T[]): T[] {
  const time = (c: T) => (c.last_message?.created_at ? Date.parse(c.last_message.created_at) || 0 : 0);
  return [...convs].sort((a, b) => {
    const ua = a.unread_count > 0 ? 1 : 0;
    const ub = b.unread_count > 0 ? 1 : 0;
    if (ua !== ub) return ub - ua;
    return time(b) - time(a);
  });
}

/** « Garde · titre » ou « Coup de main · titre », rien pour un échange privé. */
export function lookConversationContext(c: ConvLike): string | null {
  if (c.small_mission_id) return c.small_mission?.title ? `Coup de main · ${c.small_mission.title}` : "Coup de main";
  if (c.sit_id) return c.sit?.title ? `Garde · ${c.sit.title}` : "Garde";
  return null;
}
