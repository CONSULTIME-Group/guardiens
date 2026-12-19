import { useState, useMemo } from "react";
import LookFold from "@/components/look/LookFold";
import { useIsMobile } from "@/hooks/use-mobile";
import { isLookOn } from "@/lib/lookPreview";
import { ChevronRight } from "lucide-react";
import { useTranslation } from "@/i18n/react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import PageMeta from "@/components/PageMeta";
import { Button } from "@/components/ui/button";
import PageBreadcrumb from "@/components/seo/PageBreadcrumb";
import { Link, useNavigate } from "@/lib/router-compat";
import { MapPin, Search, ArrowLeft } from "lucide-react";
const guideHeaderImg = "https://erhccyqevdyevpyctsjj.supabase.co/storage/v1/object/public/property-photos/misc/guide-header.webp";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { guideGroupLabel, visiblePlaceCounts } from "@/lib/guidesListing";
interface CityGuide {
  id: string;
  city: string;
  slug: string;
  intro: string;
  ideal_for: string;
  department: string | null;
  country?: string | null;
  places_sourced_at?: string | null;
  published: boolean;
}


const GuidesListing = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [selectedDept, setSelectedDept] = useState("all");

  const { data: guides = [], isLoading, isError, isFetching, refetch } = useQuery({
    queryKey: ["city-guides-listing"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("city_guides" as any)
        .select("*")
        .eq("published", true)
        .order("city")
        .order("id");
      if (error) throw error;
      return (data || []) as unknown as CityGuide[];
    },
  });

  // Lieux comptés comme sur la page du guide (lot GL4) : un guide sourcé ou à
  // l'étranger ne compte que ses lieux sourcés.
  const { data: placeRows = [] } = useQuery({
    queryKey: ["guide-place-counts", "visible"],
    queryFn: async () => {
      // Lecture par pages de 1 000 : la base plafonne une réponse à 1 000 lignes.
      const out: { city_guide_id: string; source_url: string | null }[] = [];
      for (let from = 0; from < 20000; from += 1000) {
        const { data, error } = await supabase
          .from("city_guide_places" as any)
          .select("city_guide_id, source_url")
          .order("id")
          .range(from, from + 999);
        if (error) throw error;
        const rows = (data || []) as unknown as { city_guide_id: string; source_url: string | null }[];
        out.push(...rows);
        if (rows.length < 1000) break;
      }
      return out;
    },
  });
  const placeCounts = useMemo(() => visiblePlaceCounts(guides, placeRows), [guides, placeRows]);
  const getPlaceCount = (guideId: string) => placeCounts[guideId] ?? 0;

  // Groupes : département en France, pays ailleurs (lot GL4).
  const allDepartments = useMemo(() =>
    [...new Set(guides.map((g) => guideGroupLabel(g)).filter(Boolean))].sort((a, b) => a.localeCompare(b, "fr")),
    [guides]
  );

  const filteredGuides = useMemo(() => {
    let result = guides;
    if (selectedDept !== "all") {
      result = result.filter((g) => guideGroupLabel(g) === selectedDept);
    }
    if (search.trim()) {
      const q = search.toLowerCase().trim();
      result = result.filter((g) => g.city.toLowerCase().includes(q) || guideGroupLabel(g).toLowerCase().includes(q));
    }
    return result;
  }, [guides, search, selectedDept]);

  // Groupes par département ; les guides sans département (ex. hors de
  // France) forment un dernier groupe au lieu de disparaître de la liste.
  const departments = [...new Set(filteredGuides.map((g) => guideGroupLabel(g)))].sort(
    (a, b) => Number(a === "") - Number(b === "") || a.localeCompare(b, "fr"),
  );
  // Lot LIS13 (14/12/2026, revue de tous les écrans au téléphone, lot C) : 35 écrans mesurés.
  // Au téléphone, un département par ligne repliée, une ville par ligne ; recherche ou
  // département choisi : les villes s'affichent directement.
  const lookPhone = useIsMobile() && isLookOn();
  const lookFiltered = search.trim() !== "" || selectedDept !== "all";
  const lookRow = (guide: CityGuide) => (
    <Link key={guide.id} to={`/guides/${guide.slug}`} className="flex min-h-[60px] items-center gap-3 border-b border-border py-2 text-foreground no-underline" data-testid="guide-look-row">
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="text-[17px] font-semibold">{guide.city}</span>
        <span className="text-[15px] text-muted-foreground">{t("guides.places_count", { n: getPlaceCount(guide.id) })}</span>
      </span>
      <ChevronRight className="h-[22px] w-[22px] shrink-0 text-muted-foreground" aria-hidden="true" />
    </Link>
  );

  return (
    <>
      {isError ? (
        // Panne de lecture : 503 déclaré, noindex, sans canonical (même
        // mécanisme que le journal). Une liste vide reste une page normale.
        // Pendant un réessai, verrou de prérendu maintenu (ready faux).
        <PageMeta title={t("guides.meta_title")} description={t("guides.meta_description")} path="/guides" noindex statusCode={503} noCanonical ready={!isFetching} />
      ) : (
        <PageMeta
          title={t("guides.meta_title")}
          description={t("guides.meta_description")}
          path="/guides"
          ready={!isLoading}
        />
      )}

      <div className="bg-background">
        <PageBreadcrumb items={[{ label: t("guides.breadcrumb") }]} />
        <header className="relative border-b border-border overflow-hidden">
          <div className="absolute inset-0">
            <img src={guideHeaderImg} alt={t("guides.header_alt")} className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-r from-background/90 via-background/70 to-background/40" />
          </div>
          <div className="relative max-w-5xl mx-auto px-4 py-8 sm:py-14 md:py-20 text-left">
            <h1 className="font-heading text-2xl sm:text-4xl font-bold text-foreground mb-3">
              {t("guides.title")}
            </h1>
            <p className="text-muted-foreground text-base md:text-lg max-w-xl">
              {t("guides.subtitle")}
            </p>
          </div>
        </header>

        <div className="max-w-5xl mx-auto px-4 py-6 md:py-10">
          {/* Filters */}
          <div className="flex flex-col sm:flex-row gap-3 mb-8">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder={t("guides.search_placeholder")}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>
            <Select value={selectedDept} onValueChange={setSelectedDept}>
              <SelectTrigger className="w-full sm:w-56">
                <SelectValue placeholder={t("guides.all_departments")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t("guides.all_departments")}</SelectItem>
                {allDepartments.map((dept) => (
                  <SelectItem key={dept} value={dept}>{dept}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="h-48 bg-muted animate-pulse rounded-xl" />
              ))}
            </div>
          ) : isError ? (
            <div className="text-center py-12 space-y-4">
              <p className="text-muted-foreground">Les guides n'ont pas pu être chargés. Réessayez dans un instant.</p>
              <Button variant="outline" onClick={() => refetch()} disabled={isFetching}>Réessayer</Button>
            </div>
          ) : filteredGuides.length === 0 ? (
            <p className="text-center text-muted-foreground py-12">
              {guides.length === 0 ? t("guides.empty_default") : t("guides.empty_search")}
            </p>
          ) : (
            lookPhone ? (
              <div data-testid="guides-look">
                {departments.map((dept, index) => {
                  const deptGuides = filteredGuides.filter((g) => guideGroupLabel(g) === dept);
                  const rows = deptGuides.map(lookRow);
                  if (lookFiltered) {
                    return (
                      <section key={dept || "autres"} className="mb-6">
                        <h2 className="mb-1 font-heading text-xl font-semibold text-foreground">{dept || "Autres destinations"}</h2>
                        {rows}
                      </section>
                    );
                  }
                  const names = deptGuides.map((g) => g.city);
                  const sub = `${names.length === 1 ? "1 guide" : `${names.length} guides`} : ${names.slice(0, 3).join(", ")}${names.length > 3 ? "…" : ""}`;
                  return (
                    <LookFold key={dept || "autres"} id={`dept-${dept || "autres"}`} title={!dept ? "Autres destinations" : /^\d/.test(dept) ? `Département ${dept}` : dept} sub={sub} last={index === departments.length - 1}>
                      {rows}
                    </LookFold>
                  );
                })}
              </div>
            ) : (
            <div className="space-y-10">
              {departments.map((dept) => {
                const deptGuides = filteredGuides.filter((g) => guideGroupLabel(g) === dept);
                return (
                  <section key={dept || "autres"}>
                    <h2 className="font-heading text-xl font-semibold text-foreground mb-4">
                      {dept || "Autres destinations"}
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {deptGuides.map((guide) => {
                        const count = getPlaceCount(guide.id);
                        return (
                          <Link key={guide.id} to={`/guides/${guide.slug}`}>
                            <Card className="h-full hover:shadow-md transition-shadow border-border">
                              <CardContent className="p-5">
                                <div className="flex items-start gap-3 mb-3">
                                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                                    <MapPin className="h-5 w-5 text-primary" />
                                  </div>
                                  <div>
                                    <h3 className="font-semibold text-foreground">{guide.city}</h3>
                                    <p className="text-xs text-muted-foreground">{t("guides.places_count", { n: count })}</p>
                                  </div>
                                </div>
                                <p className="text-sm text-muted-foreground italic line-clamp-2">
                                  {guide.ideal_for}
                                </p>
                              </CardContent>
                            </Card>
                          </Link>
                        );
                      })}
                    </div>
                  </section>
                );
              })}
            </div>
            )
          )}
        </div>

        {/* JSON-LD: Breadcrumb */}


        {/* JSON-LD: CollectionPage */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "CollectionPage",
              name: "Guides locaux pour pet sitters et house sitters",
              description: "Collection de guides pratiques par ville : parcs, vétérinaires, cafés dog-friendly, sentiers de balade pour les gardiens d'animaux.",
              url: "https://guardiens.fr/guides",
              isPartOf: {
                "@type": "WebSite",
                name: "Guardiens",
                url: "https://guardiens.fr",
              },
              numberOfItems: filteredGuides.length,
              mainEntity: {
                "@type": "ItemList",
                numberOfItems: guides.length,
                itemListElement: guides.map((g, i) => ({
                  "@type": "ListItem",
                  position: i + 1,
                  url: `https://guardiens.fr/guides/${g.slug}`,
                  name: g.city,
                })),
              },
            }),
          }}
        />
      </div>
    </>
  );
};

export default GuidesListing;
