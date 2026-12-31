/** Les goûts du membre, lus et écrits dans ses deux fiches. Partagé par sa page (PRF2) et le tableau de bord (PER5). */
import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useSitterProfile } from "@/hooks/useSitterProfile";
import { useOwnerProfile } from "@/hooks/useOwnerProfile";
import { distinctTastes } from "@/lib/fiche/regles";
import { tasteWrites } from "@/lib/maPage";
import { trackProfileSaved } from "@/lib/profileSaved";

type Save = (patch: { interests: string[] }, opts: { quiet: boolean }) => Promise<boolean>;
interface Sides { sitter: { data: { interests: string[] }; saveStep: Save }; owner: { data: { interests: string[] }; saveStep: Save }; role: string | undefined }

export const tastesOf = ({ sitter, owner }: Pick<Sides, "sitter" | "owner">): string[] =>
  distinctTastes([...sitter.data.interests, ...owner.data.interests].filter((t) => t && t !== "Autre"));

/** Une fiche n'est écrite que si le membre a cet espace. Rend faux si une écriture a échoué. */
export async function writeTastes({ sitter, owner, role }: Sides, next: string[], source: string): Promise<boolean> {
  const guards = role !== "owner";
  const w = tasteWrites({ sitter: sitter.data.interests, owner: owner.data.interests, shown: tastesOf({ sitter, owner }), next, guards, hosts: role !== "sitter" });
  const s = w.sitter ? await sitter.saveStep({ interests: w.sitter }, { quiet: true }) : true;
  const o = w.owner ? await owner.saveStep({ interests: w.owner }, { quiet: true }) : true;
  if (s && o && (w.sitter || w.owner)) trackProfileSaved(guards ? "sitter" : "owner", source, { interests: next });
  return s && o;
}

export function useMyTastes() {
  const { user } = useAuth();
  const sitter = useSitterProfile();
  const owner = useOwnerProfile();
  const [saving, setSaving] = useState(false);
  const save = async (next: string[], source: string): Promise<boolean> => {
    setSaving(true);
    try { return await writeTastes({ sitter, owner, role: user?.role }, next, source); } finally { setSaving(false); }
  };
  return { tastes: tastesOf({ sitter, owner }), ready: !sitter.loading && !owner.loading && !sitter.loadError && !owner.loadError, saving, save };
}
