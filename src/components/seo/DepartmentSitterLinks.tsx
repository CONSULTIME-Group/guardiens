import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "@/lib/router-compat";
import { supabase } from "@/integrations/supabase/client";
import aquarelleBonjour from "@/assets/aquarelles/arrivee-bonjour-360.webp";
import { useSitterLinkRel } from "@/hooks/useSitterLinkRel";
import { cityOf } from "@/lib/cityGrammar";
import { sitterName } from "@/lib/departmentOwnerPage";
import { animalsLabel, pickDepartmentSitters, type DepartmentSitter } from "@/lib/departmentSitterPick";
import { DEPT_NAMES } from "@/lib/departments";
import { avatarImageUrl } from "@/lib/storageImage";

export interface DepartmentSitterCard extends DepartmentSitter {
  /** « Chiens, chats », vide si le gardien n'a rien déclaré. */
  animals?: string;
}

export interface DepartmentPublicSitters {
  sitters: DepartmentSitterCard[];
  /** Gardiens du département seul, sans les limitrophes. */
  total: number;
  /** Vrai tant que la lecture n'est pas terminée (réussie, vide ou en erreur). */
  isLoading: boolean;
  /** Lecture en échec : distinct d'un total réel de zéro. */
  isError: boolean;
}

const COLUMNS = "id, first_name, avatar_url, departement_code, identity_verified";
const READ = 60;
const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

/**
 * Gardiens montrés sur une page département, lus dans les vues publiques
 * (prénom, photo, animaux, déjà publics sur /gardiens/:id). Le total compte tous
 * les gardiens du département, remplis ou non ; le choix des visages est dans
 * `pickDepartmentSitters`. Une panne des limitrophes ou des animaux réduit la
 * section, elle ne la met pas en erreur.
 */
export function useDepartmentPublicSitters(departmentName: string | null | undefined, neighborCodes: string[] = []): DepartmentPublicSitters {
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
          ? read().in("departement_code", neighborCodes).not("avatar_url", "is", null)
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
    },
  });
  return {
    sitters: data?.sitters ?? [],
    total: data?.total ?? 0,
    isLoading: !!departmentName && (isLoading || !isFetched),
    isError,
  };
}

/** Photo du membre ; aquarelle si elle manque ou ne se charge pas. */
function SitterPhoto({ url }: { url: string | null }) {
  const [broken, setBroken] = useState(false);
  const shown = url && !broken;
  return (
    <img
      src={shown ? avatarImageUrl(url, 208) : aquarelleBonjour}
      onError={shown ? () => setBroken(true) : undefined}
      alt=""
      width={104}
      height={104}
      loading="lazy"
      decoding="async"
      className="h-[72px] w-[72px] shrink-0 rounded-full bg-muted object-cover md:h-[104px] md:w-[104px]"
    />
  );
}

interface Props {
  deptIn: string;
  /** Nom affiché quand le code est absent de la table (Polynésie française, Nouvelle-Calédonie). */
  department?: string;
  sitters: DepartmentSitterCard[];
  total: number;
  isError?: boolean;
  /** Vrai si le département a des limitrophes (métropole). */
  hasNeighbors?: boolean;
  /** Ville principale, pour ouvrir la recherche au bon endroit. */
  mainCity?: string | null;
}

/** Des personnes, avec leurs animaux et leur département (lot DEP5, avant : une liste de communes). */
const DepartmentSitterLinks = ({ deptIn, department, sitters, total, isError = false, hasNeighbors = false, mainCity = null }: Props) => {
  const linkRel = useSitterLinkRel(sitters.map((s) => s.id));
  return (
    <section className="max-w-5xl mx-auto px-4 py-10 md:py-12 border-t border-border" data-testid="department-sitters">
      <h2 className="font-heading text-2xl md:text-3xl font-bold text-foreground mb-3">Qui peut venir garder chez vous {deptIn}&nbsp;?</h2>
      {isError ? (
        <p className="text-base text-muted-foreground">La liste des gardiens n'a pas pu être chargée.</p>
      ) : (
        <>
          <p className="max-w-3xl text-lg leading-relaxed text-foreground/80">
            {total === 0 && sitters.length === 0
              ? `Aucun gardien n'est encore inscrit ${deptIn}. Ceux qui habitent plus loin peuvent répondre à votre annonce.`
              : hasNeighbors
                ? `Le gardien dort chez vous le temps de votre absence. Il peut habiter ${deptIn} ou dans un département voisin.`
                : "Le gardien dort chez vous le temps de votre absence, avec vos animaux."}
          </p>
          {sitters.length > 0 && (
            <ul className="mt-4 grid gap-x-9 sm:grid-cols-2 md:mt-7 md:gap-y-5 lg:grid-cols-3">
              {sitters.map((s) => (
                <li key={s.id}>
                  <Link to={`/gardiens/${s.id}`} rel={linkRel(s.id)} className="group flex items-center gap-4 rounded-xl py-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:gap-5 md:py-1">
                    <SitterPhoto url={s.avatar_url} />
                    <span className="min-w-0 break-words leading-snug">
                      <span className="block font-heading text-xl font-bold text-primary underline-offset-4 group-hover:underline">{sitterName(s.first_name)}</span>
                      {s.animals && <span className="block text-base text-foreground">{s.animals}</span>}
                      <span className="block text-base text-muted-foreground">
                        {[DEPT_NAMES[s.departement_code ?? ""] ?? department, s.identity_verified ? "identité vérifiée" : null].filter(Boolean).join(", ")}
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
      <p className="mt-4 text-base md:mt-6">
        <Link to={mainCity ? `/recherche-gardiens?ville=${encodeURIComponent(mainCity)}` : "/recherche-gardiens"} className="inline-flex min-h-11 items-center font-semibold text-primary underline underline-offset-4">
          Voir tous les gardiens{mainCity ? ` autour ${cityOf(mainCity)}` : ""}
        </Link>
      </p>
    </section>
  );
};

export default DepartmentSitterLinks;
