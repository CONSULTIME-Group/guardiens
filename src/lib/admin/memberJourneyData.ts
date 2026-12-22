import { supabase } from "@/integrations/supabase/client";
import { normalizeBoard, normalizeFacts, type MemberBoard, type MemberFacts, type MemberJourney } from "./memberJourney";

/** Lot UTI1 : lectures de la page Utilisateurs (drizzle 0247), refusées hors admin. */
export const MEMBER_BOARD_KEY = ["admin-member-board"];
const rpc = async (name: string, args?: Record<string, unknown>) => {
  const { data, error } = await (supabase.rpc as any)(name, args);
  if (error) throw error;
  return data;
};

export const fetchMemberBoard = async (): Promise<MemberBoard> => normalizeBoard(await rpc("admin_member_board"));

export async function fetchMemberFacts(ids: string[]): Promise<Map<string, MemberFacts>> {
  if (ids.length === 0) return new Map();
  const rows = await rpc("admin_member_facts_for", { p_ids: ids });
  return new Map((Array.isArray(rows) ? rows : []).map(normalizeFacts).filter((x): x is MemberFacts => !!x).map((f) => [f.id, f]));
}

export async function fetchMemberJourney(id: string): Promise<MemberJourney | null> {
  const raw = await rpc("admin_member_journey", { p_user_id: id });
  const facts = normalizeFacts(raw);
  return facts ? { ...facts, emails: Array.isArray(raw.emails) ? raw.emails : [] } : null;
}

/** Villes d'une recherche, accents et tirets indifférents. En échec : la recherche garde le nom et l'email. */
export async function fetchMemberCities(q: string): Promise<string[]> {
  try {
    const rows = await rpc("admin_member_cities", { p_q: q });
    return Array.isArray(rows) ? rows.filter((x): x is string => typeof x === "string") : [];
  } catch { return []; }
}

const quoted = (v: string) => `"${v.replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"`;

/** Condition « ou » de la recherche : prénom, nom, prénom et nom, email, ville, code postal. */
export function memberSearchOr(search: string, cities: string[]): string | null {
  const s = search.replace(/[%,()"\\*]/g, " ").replace(/\s+/g, " ").trim();
  if (!s) return null;
  const parts = [`first_name.ilike.%${s}%`, `last_name.ilike.%${s}%`, `email.ilike.%${s}%`];
  const [first, ...rest] = s.split(" ");
  if (rest.length) parts.push(`and(first_name.ilike.%${first}%,last_name.ilike.%${rest.join(" ")}%)`);
  if (/^\d{2,5}$/.test(s)) parts.push(`postal_code.like.${s}%`);
  if (cities.length) parts.push(`city.in.(${cities.map(quoted).join(",")})`);
  return parts.join(",");
}
