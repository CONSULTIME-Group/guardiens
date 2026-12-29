import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "@/lib/router-compat";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { trackEvent } from "@/lib/analytics";
import { VISITOR_OWNER_PUBLISH_SIGNUP_URL } from "@/lib/almaVisitorSearch";
import { departmentIn } from "@/lib/departmentGrammar";
import { DEPT_ADJACENCY } from "@/data/departmentAdjacency";
import { departmentCountLine, type ArticleDepartment, type ArticleDepartmentMode, type DepartmentCounts } from "@/lib/articleDepartment";
import porte from "@/assets/articles/porte-garde.webp";

const FIVE_MINUTES = 5 * 60 * 1000;

/** Mêmes vues et mêmes règles que la page département : les deux chiffres concordent. */
function useDepartmentCounts(name: string | null) {
  return useQuery({
    queryKey: ["article-department-counts", name],
    enabled: !!name,
    staleTime: FIVE_MINUTES,
    retry: 1,
    queryFn: async (): Promise<DepartmentCounts | null> => {
      const { data: dept, error: deptError } = await supabase.from("departements").select("code").eq("nom", name!).maybeSingle();
      if (deptError) throw deptError;
      const code = (dept?.code as string | undefined) ?? null;
      if (!code) return null;
      const count = () => supabase.from("public_profiles").select("id", { count: "exact", head: true }).in("role", ["sitter", "both"]);
      const neighbors = DEPT_ADJACENCY[code] ?? [];
      const [own, near] = await Promise.all([
        count().eq("departement_code", code),
        neighbors.length > 0 ? count().in("departement_code", neighbors) : Promise.resolve({ count: 0, error: null }),
      ]);
      if (own.error) throw own.error;
      return { own: own.count ?? 0, near: near.error ? null : near.count ?? null };
    },
  });
}

function useDepartmentCities(name: string | null) {
  const { data = [] } = useQuery({
    queryKey: ["article-department-cities", name],
    enabled: !!name,
    staleTime: FIVE_MINUTES,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("seo_city_pages")
        .select("slug, city, sitter_count")
        .eq("department", name!)
        .eq("published", true)
        .not("noindex", "is", true)
        .order("sitter_count", { ascending: false, nullsFirst: false })
        .order("slug")
        .limit(12);
      if (error) throw error;
      return (data ?? []) as { slug: string; city: string }[];
    },
  });
  return data;
}

function useDepartmentChoices(enabled: boolean) {
  const { data = [] } = useQuery({
    queryKey: ["article-department-choices"],
    enabled,
    staleTime: 60 * 60 * 1000,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("seo_department_pages")
        .select("slug, department")
        .eq("published", true)
        .not("noindex", "is", true);
      if (error) throw error;
      return (data ?? [])
        .map((d) => ({ slug: d.slug as string, name: d.department as string }))
        .sort((a, b) => a.name.localeCompare(b.name, "fr"));
    },
  });
  return data;
}

interface Props {
  mode: NonNullable<ArticleDepartmentMode>;
  articleSlug: string;
  /** Page ville de l'article, placée en tête des villes proposées. */
  citySlug?: string | null;
  isMember: boolean;
}

/** Lot FIN1 : fin d'article propriétaire, à la place de l'encadré vert. */
export default function ArticleDepartmentBlock({ mode, articleSlug, citySlug, isMember }: Props) {
  const isChoice = mode.kind === "choice";
  const [picked, setPicked] = useState<ArticleDepartment | null>(null);
  const choices = useDepartmentChoices(isChoice);
  // Liste illisible : le bloc garde son message et son lien, sans menu vide.
  const canChoose = isChoice && choices.length > 0;
  const department = mode.kind === "local" ? mode.department : picked;
  const { data: counts } = useDepartmentCounts(department?.name ?? null);
  const allCities = useDepartmentCities(mode.kind === "local" ? mode.department.name : null);
  const cities = [...allCities.filter((c) => c.slug === citySlug), ...allCities.filter((c) => c.slug !== citySlug)].slice(0, 4);
  const line = department && counts ? departmentCountLine(department.name, counts) : null;
  const deptIn = department ? departmentIn(department.name) : "";

  const track = (action: string, extra: Record<string, string> = {}) => {
    void trackEvent("cta_click", {
      source: `article:${articleSlug}`,
      metadata: { article_slug: articleSlug, cta_position: "end", cta_role: "departement", action, department: department?.slug ?? null, ...extra },
    });
  };

  return (
    <section
      aria-labelledby="article-department-title"
      data-testid="article-department-block"
      className="mt-12 mb-10 flex flex-col gap-5 border-y border-border py-9 sm:flex-row sm:items-center sm:gap-10 sm:py-12"
    >
      <img
        src={porte}
        alt="Une porte de maison, un chien sur le seuil et un chat à la fenêtre"
        width={460}
        height={452}
        loading="lazy"
        decoding="async"
        className="h-auto w-[170px] shrink-0 self-center sm:order-2 sm:w-[230px]"
      />
      <div className="min-w-0 flex-1">
        <h2 id="article-department-title" className="font-heading text-[27px] font-bold leading-tight text-foreground sm:text-3xl sm:leading-tight [text-wrap:balance]">
          {isChoice ? "Et chez vous, qui peut venir garder ?" : `Qui peut venir garder chez vous ${deptIn} ?`}
        </h2>

        {canChoose && (
          <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
            <label htmlFor="article-department" className="text-base font-medium text-foreground">Votre département</label>
            <select
              id="article-department"
              value={picked?.slug ?? ""}
              onChange={(e) => {
                const next = choices.find((c) => c.slug === e.target.value) ?? null;
                setPicked(next);
                if (next) track("choix_departement", { department: next.slug });
              }}
              className="min-h-12 w-full min-w-0 rounded-xl border border-foreground/50 bg-card px-3.5 text-base text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:flex-1"
            >
              <option value="">Choisir</option>
              {choices.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
            </select>
          </div>
        )}

        <p aria-live="polite" className="mt-5 min-h-[3.4rem] text-lg leading-normal text-foreground" data-testid="article-department-count">
          {line ? <><strong className="font-semibold text-primary">{line.strong}</strong>{line.rest}</>
            : canChoose && !department ? "Choisissez votre département, vous verrez combien de gardiens y sont inscrits."
              : "Les gardiens de chez vous et des alentours reçoivent votre annonce."}
        </p>
        <p className="mt-3 text-base leading-relaxed text-muted-foreground">
          Décrivez votre maison, vos animaux et vos dates. Votre annonce part par email aux gardiens du secteur, et vous choisissez.
        </p>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-6">
          <Button asChild size="lg" className="min-h-12 w-full sm:w-auto">
            <Link
              to={isMember ? "/sits/create" : VISITOR_OWNER_PUBLISH_SIGNUP_URL}
              data-article-cta="true"
              data-cta-position="end"
              data-cta-role="owner"
              data-article-slug={articleSlug}
            >
              Publier mon annonce de garde
            </Link>
          </Button>
          <Link
            to={department ? `/departement/${department.slug}` : "/house-sitting"}
            onClick={() => track("voir")}
            className="inline-flex min-h-11 items-center justify-center text-base font-medium text-primary underline underline-offset-4 hover:text-primary/80"
          >
            {department ? `Voir la garde ${deptIn}` : "Voir la garde par ville"}
          </Link>
        </div>

        {cities.length > 0 && (
          <p className="mt-4 text-[15px] leading-8 text-muted-foreground" data-testid="article-department-cities">
            Par ville : {cities.map((c, i) => (
              <span key={c.slug}>
                {i > 0 && ", "}
                <Link to={`/house-sitting/${c.slug}`} onClick={() => track("ville", { city: c.slug })} className="text-primary underline underline-offset-[3px] hover:text-primary/80">{c.city}</Link>
              </span>
            ))}
          </p>
        )}
      </div>
    </section>
  );
}
