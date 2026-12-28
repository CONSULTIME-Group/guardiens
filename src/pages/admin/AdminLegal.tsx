import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { useQuery } from "@tanstack/react-query";
import { legalVersionText, type LegalVersion } from "@/lib/admin/technique";
import { supabase } from "@/integrations/supabase/client";
import { priceComparisonCheck, PRICE_COMPARISON_RULE } from "@/lib/admin/priceComparisonCheck";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollText, Shield, FileText, Eye } from "lucide-react";

const legalPages = [
  {
    title: "Conditions Générales d'Utilisation",
    path: "/cgu",
    icon: ScrollText,
    description: "Règles d'utilisation de la plateforme, responsabilités des utilisateurs et de l'éditeur.",
    document: "cgu",
  },
  {
    title: "Politique de confidentialité",
    path: "/confidentialite",
    icon: Shield,
    description: "Traitement des données personnelles, durée de conservation, droits RGPD.",
    document: "privacy",
  },
  {
    title: "Mentions légales",
    path: "/mentions-legales",
    icon: FileText,
    description: "Informations sur l'éditeur (Jérémie Martinot, EI), hébergement, contact.",
    document: null,
  },
  {
    title: "Conditions Générales de Service",
    path: "/cgs",
    icon: ScrollText,
    description: "Conditions commerciales du service : gratuité, fonctionnalités incluses, passage éventuel au payant.",
    document: "cgs",
  },
  {
    title: "Politique cookies",
    path: "/cookies",
    icon: Shield,
    description: "Cookies par finalité, durée, émetteur, et gestion du consentement.",
    document: null,
  },
];

/**
 * Lot SEO1 (19/10/2026) : la ligne « comparaison tarifaire » se calcule sur
 * les articles publiés (src/lib/admin/priceComparisonCheck.ts), jamais en dur.
 */
const usePriceComparisonArticles = () =>
  useQuery({
    queryKey: ["admin-legal-price-comparison"],
    staleTime: 5 * 60_000,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("articles")
        .select("slug")
        .eq("published", true)
        .like("content", PRICE_COMPARISON_RULE.price)
        .like("content", PRICE_COMPARISON_RULE.externalLink)
        .order("slug");
      if (error) throw error;
      return ((data ?? []) as Array<{ slug: string }>).map((r) => r.slug);
    },
  });

const AdminLegal = () => {
  const versions = useQuery({
    queryKey: ["admin-legal-versions"],
    queryFn: async () => {
      const { data, error } = await (supabase.from("legal_document_versions" as never) as any).select("document, version, effective_on");
      if (error) throw error;
      return data as LegalVersion[];
    },
  });
  const price = priceComparisonCheck(usePriceComparisonArticles());
  return (
    <div className="space-y-6">
      <AdminPageHeader title="Pages légales" description="La version en vigueur de chaque page. Un nouveau texte passe par une nouvelle version, annoncée aux membres." />

      <div className="grid gap-4">
        {legalPages.map((page) => (
          <Card key={page.path}>
            <CardContent className="flex items-center justify-between py-4 px-5">
              <div className="flex items-start gap-4">
                <div className="p-2 rounded-lg bg-muted">
                  <page.icon className="h-5 w-5 text-muted-foreground" />
                </div>
                <div>
                  <h3 className="font-medium text-sm">{page.title}</h3>
                  <p className="text-xs text-muted-foreground mt-0.5 max-w-md">{page.description}</p>
                  <p className="text-[13px] text-foreground mt-1">{legalVersionText(page.document, versions.data)}</p>
                </div>
              </div>
              <div className="flex gap-2 shrink-0">
                <Button size="sm" variant="outline" className="text-xs h-8" asChild>
                  <a href={page.path} target="_blank" rel="noopener noreferrer">
                    <Eye className="h-3.5 w-3.5 mr-1.5" />
                    Voir
                  </a>
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Contrôle des articles</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div data-testid="legal-price-comparison" data-state={price.state} className="space-y-1">
              <div className="flex items-center gap-2">
                <div className={`h-2 w-2 rounded-full ${price.state === "ok" ? "bg-success" : price.state === "loading" ? "bg-muted-foreground" : "bg-warning"}`} />
                <span className="text-xs text-muted-foreground">{price.label}</span>
                {price.state === "ok" && <Badge variant="outline" className="text-[10px] h-4">OK</Badge>}
              </div>
              {price.slugs.length > 0 && (
                <ul className="ml-4 list-disc space-y-0.5 pl-3 text-[11px] text-muted-foreground">
                  {price.slugs.map((slug) => (
                    <li key={slug}>
                      <a href={`/actualites/${slug}`} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">{slug}</a>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminLegal;
