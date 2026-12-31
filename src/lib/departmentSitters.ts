/** Gardiens montrés sur une page département (lots DEP5, SEO4), choisis avant l'envoi (lot DATA3). */
import { supabase } from "@/integrations/supabase/client";
import { animalsLabel, pickDepartmentSitters, type DepartmentSitter } from "@/lib/departmentSitterPick";
import { readShown } from "@/lib/visitorReads";

export interface DepartmentSitterCard extends DepartmentSitter {
  /** « Chiens, chats », vide si le gardien n'a rien déclaré. */
  animals?: string;
}
export interface DepartmentSittersRead { sitters: DepartmentSitterCard[]; total: number }

const COLUMNS = "id, first_name, departement_code, identity_verified";
const READ = 60;
const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

/** Lecture en base : rendu des pages et relais des visiteurs. */
export async function readDepartmentSitters(departmentName: string, neighborCodes: string[]): Promise<DepartmentSittersRead> {
  const { data: dept, error: deptError } = await supabase
    .from("departements")
    .select("code")
    .eq("nom", departmentName)
    .maybeSingle();
  const code = (dept?.code as string | undefined) ?? null;
  if (deptError) throw deptError;
  if (!code) return { sitters: [] as DepartmentSitterCard[], total: 0 };
  const read = () => supabase.from("public_profiles").select(COLUMNS, { count: "exact" }).in("role", ["sitter", "both"]);
  const [own, near] = await Promise.all([
    read().eq("departement_code", code)
      .order("identity_verified", { ascending: false, nullsFirst: false })
      .order("completed_sits_count", { ascending: false, nullsFirst: false })
      .order("profile_completion", { ascending: false, nullsFirst: false })
      .order("id", { ascending: true })
      .limit(READ),
    neighborCodes.length > 0
      ? read().in("departement_code", neighborCodes)
        .order("identity_verified", { ascending: false, nullsFirst: false })
        .order("completed_sits_count", { ascending: false, nullsFirst: false })
        .order("profile_completion", { ascending: false, nullsFirst: false })
        .order("id", { ascending: true })
        .limit(READ)
      : null,
  ]);
  if (own.error) throw own.error;
  const ownRows = (own.data ?? []) as DepartmentSitter[];
  const nearRows = (near && !near.error ? near.data ?? [] : []) as DepartmentSitter[];
  const ids = [...ownRows, ...nearRows].map((s) => s.id);
  const types = ids.length > 0
    ? await supabase.from("public_sitter_profiles").select("user_id, animal_types").in("user_id", ids)
    : { data: [], error: null };
  const animals = types.error ? null : new Map((types.data ?? []).map((r) => [r.user_id as string, animalsLabel(r.animal_types as string[] | null)]));
  const sitters = pickDepartmentSitters(ownRows, nearRows, animals, Math.floor(Date.now() / WEEK_MS));
  return { sitters: sitters.map((s): DepartmentSitterCard => ({ ...s, animals: animals?.get(s.id) ?? "" })), total: own.count ?? 0 };
}

/** Dans une page : le relais du site choisit, les autres profils ne quittent pas la base. */
export const loadDepartmentSitters = (departmentName: string, neighborCodes: string[]): Promise<DepartmentSittersRead> =>
  readShown("departement", { departmentName, neighborCodes }, () => readDepartmentSitters(departmentName, neighborCodes));
