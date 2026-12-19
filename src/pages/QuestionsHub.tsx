import { useEffect, useMemo, useState } from "react";
import LookMaybeFold from "@/components/look/LookMaybeFold";
import { useIsMobile } from "@/hooks/use-mobile";
import { isLookOn } from "@/lib/lookPreview";
import { Link, useNavigate, useSearchParams } from "@/lib/router-compat";
import { Search } from "lucide-react";
import PageMeta from "@/components/PageMeta";
import PageBreadcrumb from "@/components/seo/PageBreadcrumb";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import EntraideSortiesTabs from "@/components/outings/EntraideSortiesTabs";
import { HUB_SHELL, HUB_TABS, HubBody, HubHeader } from "@/components/outings/HubHeader";
import QuestionAccordionItem, { type QuestionListItem } from "@/components/community/QuestionAccordionItem";
import AskQuestionSheet from "@/components/community/AskQuestionSheet";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { trackEvent } from "@/lib/analytics";
import {
  QUESTIONS_COPY,
  QUESTIONS_PATH,
  isSearchActive,
  questionsHubNoindex,
  searchAskTitle,
  searchResultLine,
} from "@/lib/communityQuestions";

const LIST_COLUMNS = "id, author_id, category, title, body, city, answers_count";
const SEARCH_DEBOUNCE_MS = 300;

/**
 * Lot QDC1 (08/12/2026, maquette Claude Design « Questions du coin », GO de
 * Jérémie) : quatrième onglet de « Entraide & sorties ». Une recherche, une
 * liste de questions repliées, « Poser une question ».
 * ?poser=1 ouvre la feuille ; ?ouvrir=<id> déplie cette question.
 */
const QuestionsHub = () => {
  // Lot LIS12 : au téléphone avec l'allure, idées, pourquoi et articles repliés.
  const lookPhone = useIsMobile() && isLookOn();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const [items, setItems] = useState<QuestionListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [term, setTerm] = useState("");
  const [results, setResults] = useState<QuestionListItem[] | null>(null);
  const [searching, setSearching] = useState(false);
  const [searchFailed, setSearchFailed] = useState(false);
  const [openId, setOpenId] = useState<string | null>(params.get("ouvrir"));
  const [askOpen, setAskOpen] = useState(false);
  const [askTitle, setAskTitle] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setFailed(false);
    supabase
      .from("community_questions")
      .select(LIST_COLUMNS)
      .eq("is_hidden", false)
      .order("is_pinned", { ascending: false })
      .order("created_at", { ascending: false })
      .limit(50)
      .then(async ({ data, error }) => {
        if (cancelled) return;
        if (error) setFailed(true);
        let rows = (data as QuestionListItem[] | null) ?? [];
        // ?ouvrir= peut viser une question plus ancienne que la liste : elle passe en tête.
        const target = params.get("ouvrir");
        if (target && !rows.some((r) => r.id === target)) {
          const { data: one } = await supabase.from("community_questions").select(LIST_COLUMNS).eq("id", target).eq("is_hidden", false).maybeSingle();
          if (cancelled) return;
          if (one) rows = [one as QuestionListItem, ...rows];
        }
        setItems(rows);
        setLoading(false);
      });
    return () => { cancelled = true; };
    // La cible ?ouvrir= se lit à chaque relecture ; params n'entre pas dans les dépendances.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reloadKey]);

  useEffect(() => {
    if (!isSearchActive(term)) {
      setResults(null);
      setSearching(false);
      return;
    }
    setSearching(true);
    let cancelled = false;
    const t = window.setTimeout(async () => {
      const q = term.trim();
      const { data, error } = await (supabase.rpc as any)("search_community_questions", { p_query: q, p_limit: 30 });
      if (cancelled) return;
      const rows = error ? [] : ((data as QuestionListItem[] | null) ?? []);
      setSearchFailed(Boolean(error));
      setResults(rows);
      setSearching(false);
      trackEvent("questions_search", { metadata: { query_length: q.length, results: rows.length } });
    }, SEARCH_DEBOUNCE_MS);
    return () => { cancelled = true; window.clearTimeout(t); };
  }, [term, reloadKey]);

  const openAsk = (title = "") => {
    if (!isAuthenticated) {
      navigate(`/login?redirect=${encodeURIComponent(`${QUESTIONS_PATH}?poser=1`)}`);
      return;
    }
    setAskTitle(title);
    setAskOpen(true);
  };

  useEffect(() => {
    if (params.get("poser") !== "1") return;
    const next = new URLSearchParams(params);
    next.delete("poser");
    setParams(next, { replace: true });
    openAsk();
    // Lecture unique du paramètre à l'arrivée.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toggle = (id: string) => {
    const opening = openId !== id;
    setOpenId(opening ? id : null);
    if (opening) trackEvent("question_expanded", { metadata: { question_id: id, from_search: results !== null } });
  };

  const shown = results ?? items;
  const noindex = useMemo(() => questionsHubNoindex(items), [items]);
  const searchActive = results !== null;

  return (
    <div className={`${HUB_SHELL} flex flex-col gap-4 pb-24`}>
      <PageMeta
        title="Questions du coin : animaux, jardin, maison, garde"
        description="Posez votre question aux membres Guardiens près de chez vous : animaux, potager, maison, garde. Les réponses utiles remontent en tête. Guardiens est gratuit."
        path={QUESTIONS_PATH}
        noindex={loading || noindex}
      />
      <div>
        <div className="hidden md:block"><PageBreadcrumb items={[{ label: "Entraide & sorties", href: "/petites-missions" }, { label: QUESTIONS_COPY.tab }]} /></div>
        <div className={HUB_TABS}><EntraideSortiesTabs active="questions" /></div>
        <HubHeader
          title={QUESTIONS_COPY.title}
          phrase={QUESTIONS_COPY.intro}
          phraseShort={QUESTIONS_COPY.introShort}
          actions={
            <Button size="lg" className="h-[52px] rounded-2xl text-base sm:h-12" onClick={() => openAsk()} data-testid="questions-ask">
              {QUESTIONS_COPY.ask}
            </Button>
          }
        >
          <label className="relative block w-full md:max-w-md" data-testid="questions-search">
            <span className="sr-only">{QUESTIONS_COPY.searchLabel}</span>
            <Search aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              value={term}
              onChange={(e) => setTerm(e.target.value)}
              placeholder={QUESTIONS_COPY.searchPlaceholder}
              className="h-12 rounded-xl pl-10 text-base"
              data-testid="questions-search-input"
            />
          </label>
        </HubHeader>
      </div>

      <HubBody
        after={
          <LookMaybeFold on={lookPhone} id="comment" title={QUESTIONS_COPY.howTitle} sub="Vous posez, les membres qui savent répondent" last>
          <aside className="rounded-2xl border border-border bg-card px-5 py-4" data-testid="questions-how">
            <h2 className="font-heading text-lg font-semibold text-foreground">{QUESTIONS_COPY.howTitle}</h2>
            <ol className="mt-3 flex flex-col gap-2 text-sm leading-relaxed text-foreground">
              {QUESTIONS_COPY.how.map((line, i) => (
                <li key={i} className="flex gap-2.5">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">{i + 1}</span>
                  <span>{line}</span>
                </li>
              ))}
            </ol>
          </aside>
          </LookMaybeFold>
        }
        list={
          <div className="flex flex-col gap-4">
            <h2 id="questions-liste" className="scroll-mt-24 font-heading text-xl font-semibold text-foreground sm:text-2xl" aria-live="polite">
              {searchActive ? (searchFailed ? `Recherche : « ${term.trim()} »` : searchResultLine(shown.length, term)) : QUESTIONS_COPY.recent}
            </h2>

            {(loading || searching) && (
              <div className="flex flex-col gap-3" aria-busy="true">
                {[0, 1, 2].map((i) => <Skeleton key={i} className="h-[72px] w-full rounded-2xl" />)}
              </div>
            )}
            {searchActive && searchFailed && !searching && (
              <p role="alert" className="rounded-xl border border-border bg-card px-4 py-3 text-sm">{QUESTIONS_COPY.searchFailed}</p>
            )}
            {failed && !searchActive && (
              <p role="alert" className="rounded-xl border border-border bg-card px-4 py-3 text-sm">
                Lecture impossible pour le moment. Rechargez la page dans un instant.
              </p>
            )}

            {!loading && !searching && shown.length > 0 && (
              <ul className="flex flex-col gap-3" data-testid="questions-list">
                {shown.map((q) => (
                  <QuestionAccordionItem
                    key={q.id}
                    question={q}
                    open={openId === q.id}
                    onToggle={() => toggle(q.id)}
                    onChanged={() => setReloadKey((k) => k + 1)}
                  />
                ))}
              </ul>
            )}

            {!loading && !searching && searchActive && !searchFailed && (
              <section className="flex flex-col items-start gap-3 rounded-2xl bg-accent/30 px-5 py-5" data-testid="questions-search-ask">
                {shown.length > 0 && <p className="font-heading text-lg font-semibold text-foreground">{searchAskTitle(term)}</p>}
                <Button variant={shown.length > 0 ? "outline" : "default"} className="h-11 rounded-xl" onClick={() => openAsk(term.trim())}>{QUESTIONS_COPY.ask}</Button>
              </section>
            )}

            {!loading && !failed && !searchActive && items.length === 0 && (
              <section className="flex flex-col items-start gap-3 rounded-2xl bg-accent/30 px-5 py-5" data-testid="questions-empty">
                <p className="font-heading text-lg font-semibold text-foreground">La première question du coin, c'est la vôtre.</p>
                <Button className="h-11 rounded-xl" onClick={() => openAsk()}>{QUESTIONS_COPY.ask}</Button>
              </section>
            )}

            <p className="text-sm text-muted-foreground">
              Un coup de main concret ? <Link to="/petites-missions/creer" className="font-semibold text-primary underline underline-offset-4">Demandez-le dans l'entraide</Link>.
            </p>
          </div>
        }
      />

      <AskQuestionSheet
        open={askOpen}
        onOpenChange={setAskOpen}
        initialTitle={askTitle}
        onPosted={(id) => {
          setTerm("");
          setOpenId(id);
          setReloadKey((k) => k + 1);
        }}
      />
    </div>
  );
};

export default QuestionsHub;
