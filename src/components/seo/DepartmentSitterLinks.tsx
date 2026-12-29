import { Link } from "@/lib/router-compat";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { publicFirstName } from "@/lib/displayName";
import { sitterName, sittersByCommune } from "@/lib/departmentOwnerPage";
import { useSitterLinkRel } from "@/hooks/useSitterLinkRel";

/** Nombre de fiches liées sur une page département. */
export const DEPARTMENT_SITTER_LINKS_SIZE = 12;

export interface DepartmentSitterLink {
  id: string;
  first_name: string | null;
  city: string | null;
}

export interface DepartmentPublicSitters {
  sitters: DepartmentSitterLink[];
  total: number;
  /** Vrai tant que la lecture n'est pas terminée (réussie, vide ou en erreur). */
  isLoading: boolean;
  /** Lecture en échec : distinct d'un total réel de zéro. */
  isError: boolean;
}

/**
 * Gardiens d'un département, lus dans la vue publique `public_profiles`
 * uniquement (prénom et ville, déjà publics sur /gardiens/:id). Aucun
 * filtre de vivier (ni complétion, ni vérification, ni prénom renseigné) :
 * tri par identité vérifiée, puis avatar_url non nul d'abord (à l'intérieur,
 * ordre alphabétique de l'adresse de l'image, sans signification, seulement
 * stable), puis identifiant, puis plafond. Le nombre réel est renvoyé pour le
 * lien vers la liste complète.
 */
export function useDepartmentPublicSitters(departmentName: string | null | undefined): DepartmentPublicSitters {
  const { data, isLoading, isFetched, isError } = useQuery({
    queryKey: ["department-public-sitters", departmentName],
    enabled: !!departmentName,
    staleTime: 5 * 60 * 1000,
    retry: 1,
    queryFn: async () => {
      const { data: dept, error: deptError } = await supabase
        .from("departements")
        .select("code")
        .eq("nom", departmentName!)
        .maybeSingle();
      const code = (dept?.code as string | undefined) ?? null;
      if (deptError) throw deptError;
      if (!code) return { sitters: [] as DepartmentSitterLink[], total: 0 };
      const { data: rows, count, error } = await supabase
        .from("public_profiles")
        .select("id, first_name, city", { count: "exact" })
        .in("role", ["sitter", "both"])
        .eq("departement_code", code)
        .order("identity_verified", { ascending: false, nullsFirst: false })
        .order("avatar_url", { ascending: true, nullsFirst: false })
        .order("id", { ascending: true })
        .limit(DEPARTMENT_SITTER_LINKS_SIZE);
      if (error) throw error;
      return { sitters: (rows ?? []) as DepartmentSitterLink[], total: count ?? 0 };
    },
  });
  return {
    sitters: data?.sitters ?? [],
    total: data?.total ?? 0,
    isLoading: !!departmentName && (isLoading || !isFetched),
    isError,
  };
}

interface Props {
  deptIn: string;
  sitters: DepartmentSitterLink[];
  total: number;
  isError?: boolean;
}

/** Libellé affiché : prénom public, repli neutre si absent (jamais d'identifiant). */
export const sitterLinkLabel = (s: DepartmentSitterLink): string => {
  const name = publicFirstName(s.first_name) || "Gardien inscrit";
  return s.city ? `${name}, ${s.city}` : name;
};

const ANIMALS: Record<string, string> = { Chiens: "chiens", Chats: "chats", Chevaux: "chevaux", Oiseaux: "oiseaux", "Animaux de ferme": "animaux de ferme" };

/** Animaux déclarés par chaque gardien, en complément : une lecture en échec laisse le prénom seul. */
function useSitterAnimals(ids: string[]): Map<string, string> {
  const key = [...ids].sort();
  const { data } = useQuery({
    queryKey: ["department-sitter-animals", key.join("|")],
    enabled: key.length > 0,
    staleTime: 5 * 60 * 1000,
    retry: 1,
    queryFn: async () => {
      const { data: rows, error } = await supabase.from("public_sitter_profiles").select("user_id, animal_types").in("user_id", key);
      if (error) throw error;
      return (rows ?? []) as { user_id: string; animal_types: string[] | null }[];
    },
  });
  return new Map((data ?? []).map((r) => [r.user_id, (r.animal_types ?? []).map((t) => ANIMALS[t]).filter(Boolean).slice(0, 3).join(", ")]));
}

/** Liens HTML vers les fiches publiques des gardiens, rangés par commune (lot DEP1). */
const DepartmentSitterLinks = ({ deptIn, sitters, total, isError = false }: Props) => {
  const ids = sitters.map((s) => s.id);
  const linkRel = useSitterLinkRel(ids);
  const animals = useSitterAnimals(ids);
  const groups = sittersByCommune(sitters);
  const single = groups.length === 1;
  return (
    <section className="max-w-5xl mx-auto px-4 py-10 md:py-12 border-t border-border">
      <h2 className="font-heading text-2xl md:text-3xl font-bold text-foreground mb-5">Des gardiens inscrits {deptIn}{groups.length > 1 ? ", commune par commune" : ""}</h2>
      {isError ? (
        <p className="text-base text-muted-foreground">La liste des gardiens n'a pas pu être chargée.</p>
      ) : sitters.length === 0 ? (
        <p className="text-base text-muted-foreground">Aucun gardien n'est encore inscrit {deptIn}. Ceux qui habitent plus loin peuvent répondre à votre annonce.</p>
      ) : (
        <ul className={single ? undefined : "grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3"}>
          {groups.map((group) => (
            <li key={group.commune ?? "sans-commune"} className="border-t border-border py-3">
              <p className="font-heading text-lg font-bold leading-snug text-foreground">{group.commune ?? "Dans le département"}</p>
              <ul className={single ? "grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3" : undefined}>
                {group.sitters.map((s) => (
                  <li key={s.id} className="text-base text-foreground/80">
                    <Link to={`/gardiens/${s.id}`} rel={linkRel(s.id)} aria-label={sitterLinkLabel(s)} className="inline-flex min-h-11 items-center font-medium text-primary underline underline-offset-4">
                      {sitterName(s.first_name)}
                    </Link>
                    {animals.get(s.id) && <span> : {animals.get(s.id)}</span>}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      )}
      <p className="mt-5 text-base">
        <Link to="/recherche-gardiens" className="inline-flex min-h-11 items-center font-semibold text-primary underline underline-offset-4">
          Voir tous les gardiens
        </Link>
        {!isError && <span className="text-muted-foreground"> ({total} {total === 1 ? "inscrit" : "inscrits"} {deptIn})</span>}
      </p>
    </section>
  );
};

export default DepartmentSitterLinks;
