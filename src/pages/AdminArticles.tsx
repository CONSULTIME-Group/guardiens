/** Lot OUT4 : articles, sur le modèle commun des contenus. Ce qui manque se lit sur la ligne, les redirigés sont à part. */
import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { PenLine } from "lucide-react";
import { Link, useNavigate } from "@/lib/router-compat";
import { supabase } from "@/integrations/supabase/client";
import { ContentMenuItem, ContentTable } from "@/components/admin/contents/ContentTable";
import { Button } from "@/components/ui/button";
import { CONTENTS_KEY } from "@/hooks/useContents";
import { ARTICLE_CATEGORIES } from "@/lib/admin/articleCategories";
import { articleIssues, type ArticleCheckInput } from "@/lib/admin/articleChecks";
import { fetchAllRows } from "@/lib/admin/fetchAllRows";
import { reportAdminReadError } from "@/lib/admin/readError";
import type { ContentRow } from "@/lib/admin/contents";

const AdminArticles = () => {
  const navigate = useNavigate();
  const { data } = useQuery({
    queryKey: [...CONTENTS_KEY, "article-checks"],
    staleTime: 0,
    queryFn: async () => {
      try {
        const { rows } = await fetchAllRows<ArticleCheckInput & { id: string }>((from, to) =>
          supabase.from("articles").select("id, title, excerpt, content, meta_title, meta_description, hero_image_alt, internal_links").order("id", { ascending: true }).range(from, to) as any);
        return rows;
      } catch (e) { reportAdminReadError("Articles : points à revoir", e); throw e; }
    },
  });
  const issues = useMemo(() => new Map((data ?? []).map((a) => [a.id, articleIssues(a)])), [data]);
  const toReview = (r: ContentRow) => r.state === "online" && (issues.get(r.id)?.length ?? 0) > 0;

  return (
    <ContentTable kind="articles"
      action={<Button asChild size="sm" className="min-h-12 shrink-0 rounded-full px-5 text-base font-semibold"><Link to="/admin/articles/new">Nouvel article</Link></Button>}
      moreFilters={[{ key: "review", label: "À revoir", test: toReview }]}
      note={(r) => [ARTICLE_CATEGORIES[r.detail] ?? "", toReview(r) ? `à revoir : ${issues.get(r.id)!.join(", ")}` : ""].filter(Boolean).join(" · ")}
      href={(r) => `/admin/articles/${r.id}`}
      menu={(r) => <ContentMenuItem icon={<PenLine className="h-4 w-4" />} title="Modifier" text="Texte, photo et référencement" onSelect={() => navigate(`/admin/articles/${r.id}`)} />}
    />
  );
};

export default AdminArticles;
