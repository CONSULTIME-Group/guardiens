import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import {
  articlesWithoutImpressions,
  countByStatus,
  type PageImpressions,
  type PageTotals,
  type SeoArticle,
} from "@/lib/admin/seoMetrics";
import { SEO_KEEP_DAYS, articleAgeDays, recentActionsByPath, type SeoLogEntry } from "@/lib/admin/seoActionLog";
import { useLogSeoAction } from "@/hooks/useSeoActionLog";
import { TodoRow } from "@/components/admin/traffic/TrafficParts";

interface Props {
  /** Lot SEO-A : articles publiés avec leur statut Google (useSeoArticles). */
  publishedArticles: SeoArticle[];
  /** Liste complète des pages Google (lot A10), undefined si GSC indisponible. */
  pages: PageImpressions[] | undefined;
  /** Lot TRF-5 : impressions par page, pour proposer une cible de redirection vue par Google. */
  totals?: Map<string, PageTotals>;
  /** Lot TRF-5 : journal des actions SEO. */
  log?: SeoLogEntry[];
  /** Appelé après une redirection ou une sortie de l'index, pour relire les articles. */
  onChanged?: () => void;
}

/** Lot TRF-5 : sous 30 jours, pousser l'adresse a du sens ; au-delà, le geste utile est éditorial. */
export const PUSH_MAX_AGE_DAYS = 30;
/** Lot TRF-7 : une adresse signalée quitte la liste deux semaines, le temps que les moteurs passent. */
export const PUSH_REST_DAYS = 14;

/**
 * Articles indexables publiés depuis plus de 7 jours, jamais affichés par
 * Google. Lot TRF-5 (15/11/2026, maquette validée) : le geste dépend de l'âge.
 * Moins de 30 jours : pousser l'adresse. Au-delà : rediriger vers un article
 * vu par Google, sortir de l'index, ou garder (hors liste 90 jours).
 */
export default function NoImpressionActionable({ publishedArticles, pages, totals, log = [], onChanged }: Props) {
  const [busy, setBusy] = useState<string | null>(null);
  const [bulkBusy, setBulkBusy] = useState(false);
  const [list, setList] = useState<"fresh" | "old" | null>(null);
  const [openSlug, setOpenSlug] = useState<string | null>(null);
  const [target, setTarget] = useState("");
  const [done, setDone] = useState<Set<string>>(new Set());
  const logAction = useLogSeoAction();

  const kept = useMemo(() => {
    const recent = recentActionsByPath(log.filter((e) => e.kind === "traite" || e.kind === "redirection" || e.kind === "noindex"), SEO_KEEP_DAYS);
    return new Set([...recent.keys()]);
  }, [log]);

  // Lot SEO-A : seuls les articles indexables sont attendus dans Google ;
  // redirigés, noindex et canoniques ailleurs sont comptés à part, jamais poussés.
  const { orphans, setAside, keptCount } = useMemo(() => {
    if (!pages) return { orphans: [] as SeoArticle[], setAside: countByStatus([]), keptCount: 0 };
    const without = articlesWithoutImpressions(publishedArticles, pages);
    const indexable = without.filter((a) => a.status === "indexable");
    const visible = indexable.filter((a) => !kept.has(`/actualites/${a.slug}`) && !done.has(a.slug));
    return {
      orphans: visible,
      setAside: countByStatus(without.filter((a) => a.status !== "indexable")),
      keptCount: indexable.length - visible.length,
    };
  }, [publishedArticles, pages, kept, done]);
  const asideTotal = setAside.redirige + setAside.noindex + setAside.canonique_ailleurs;

  const pushed = useMemo(() => recentActionsByPath(log.filter((e) => e.kind === "indexnow"), PUSH_REST_DAYS), [log]);
  const young = orphans.filter((a) => articleAgeDays(a.published_at, a.created_at) < PUSH_MAX_AGE_DAYS);
  const fresh = young.filter((a) => !pushed.has(`/actualites/${a.slug}`));
  const waiting = young.length - fresh.length;
  const old = orphans.filter((a) => articleAgeDays(a.published_at, a.created_at) >= PUSH_MAX_AGE_DAYS);

  // Cibles de redirection : articles indexables vus par Google, les plus vus d'abord.
  const targets = useMemo(() => {
    if (!totals) return [] as { slug: string; title: string; impressions: number }[];
    return publishedArticles
      .filter((a) => a.status === "indexable")
      .map((a) => ({ slug: a.slug, title: a.title, impressions: totals.get(`/actualites/${a.slug}`)?.impressions ?? 0 }))
      .filter((a) => a.impressions > 0)
      .sort((a, b) => b.impressions - a.impressions);
  }, [publishedArticles, totals]);

  const pushSlugs = async (slugs: string[], source: string) => {
    const { data, error } = await supabase.functions.invoke("notify-indexnow", { body: { slugs, source } });
    if (error) throw error;
    return data as { ok?: boolean; submitted?: number };
  };

  const pushOne = async (slug: string) => {
    setBusy(slug);
    try {
      const data = await pushSlugs([slug], "no-impression-single");
      if (data?.ok) {
        toast.success(`Envoyé : ${slug}`);
        logAction.mutate({ kind: "indexnow", path: `/actualites/${slug}` });
      } else toast.error("Échec IndexNow");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Erreur IndexNow");
    } finally {
      setBusy(null);
    }
  };

  const pushAll = async () => {
    if (fresh.length === 0) return;
    // Lot A10 : confirmation avant l'envoi groupé.
    const ok = window.confirm(`Envoyer ${fresh.length} adresse${fresh.length > 1 ? "s" : ""} à Bing et aux moteurs qui suivent IndexNow ?`);
    if (!ok) return;
    setBulkBusy(true);
    try {
      const slugs = fresh.map((o) => o.slug);
      const data = await pushSlugs(slugs, "no-impression-bulk");
      if (data?.ok === false) throw new Error("Échec de l'envoi");
      for (const slug of slugs) await logAction.mutateAsync({ kind: "indexnow", path: `/actualites/${slug}` });
      toast.success(`${(data?.submitted ?? 0).toLocaleString("fr-FR")} adresses envoyées à Bing et Yandex.`);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Erreur IndexNow");
    } finally {
      setBulkBusy(false);
    }
  };

  const finish = (slug: string) => {
    setDone((prev) => new Set(prev).add(slug));
    setOpenSlug(null);
    setTarget("");
  };

  const keep = async (slug: string) => {
    setBusy(slug);
    try {
      await logAction.mutateAsync({ kind: "traite", path: `/actualites/${slug}`, note: "Article gardé tel quel" });
      toast.success("Article gardé, hors liste pendant 90 jours.");
      finish(slug);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Enregistrement impossible");
    } finally { setBusy(null); }
  };

  const noindex = async (slug: string) => {
    if (!window.confirm(`Sortir /actualites/${slug} de l'index des moteurs ? L'article reste en ligne et lisible.`)) return;
    setBusy(slug);
    try {
      const { error } = await supabase.from("articles").update({ noindex: true } as never).eq("slug", slug);
      if (error) throw error;
      await logAction.mutateAsync({ kind: "noindex", path: `/actualites/${slug}` });
      toast.success("Article sorti de l'index.");
      finish(slug);
      onChanged?.();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Modification impossible");
    } finally { setBusy(null); }
  };

  const redirect = async (slug: string) => {
    if (!target) return;
    if (!window.confirm(`Rediriger /actualites/${slug} vers /actualites/${target} ? Les visiteurs et les moteurs arrivent sur l'article cible.`)) return;
    setBusy(slug);
    try {
      const { error } = await (supabase.from as any)("redirects").insert({
        slug_from: slug, slug_to: target, redirect_type: 301, scope: "article",
        notes: "Admin Trafic : article jamais vu par Google",
      });
      if (error) throw error;
      await logAction.mutateAsync({ kind: "redirection", path: `/actualites/${slug}`, note: `Vers /actualites/${target}` });
      toast.success("Redirection posée.");
      finish(slug);
      onChanged?.();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Redirection impossible");
    } finally { setBusy(null); }
  };

  if (orphans.length === 0) return null;

  const dateOf = (a: SeoArticle) => (a.published_at ? new Date(a.published_at).toLocaleDateString("fr-FR", { timeZone: "Europe/Paris" }) : "·");

  const many = (n: number, one: string, more: string) => `${n.toLocaleString("fr-FR")} ${n > 1 ? more : one}`;
  const aside = [`${setAside.redirige} redirigé${setAside.redirige > 1 ? "s" : ""}`, `${setAside.noindex} hors index`, `${setAside.canonique_ailleurs} rattaché${setAside.canonique_ailleurs > 1 ? "s" : ""} à une autre page`, ...(keptCount > 0 ? [`${keptCount} gardé${keptCount > 1 ? "s" : ""} ou traité${keptCount > 1 ? "s" : ""} depuis moins de 90 jours`] : [])].join(", ");

  return (
    <>
      {fresh.length > 0 && (
        <TodoRow testid="no-impression-fresh" title={`${many(fresh.length, "article récent", "articles récents")} à signaler aux moteurs`}
          text={`Publié${fresh.length > 1 ? "s" : ""} depuis 7 à ${PUSH_MAX_AGE_DAYS} jours, premier affichage attendu.${waiting > 0 ? ` ${many(waiting, "autre déjà signalé", "autres déjà signalés")}.` : ""}`}
          below={list === "fresh" && (
            <ul className="mt-4 text-sm">
              {fresh.map((a) => (
                <li key={a.slug} className="flex items-center justify-between gap-2 border-b border-border/40 py-1.5">
                  <a href={`https://guardiens.fr/actualites/${a.slug}`} target="_blank" rel="noreferrer" className="font-mono text-xs truncate hover:underline flex-1 min-w-0">/actualites/{a.slug}</a>
                  <span className="text-xs text-muted-foreground shrink-0">{dateOf(a)}</span>
                  <Button size="sm" variant="outline" onClick={() => pushOne(a.slug)} disabled={busy === a.slug || bulkBusy} className="min-h-11 sm:min-h-9">
                    {busy === a.slug ? "…" : "Signaler"}
                  </Button>
                </li>
              ))}
            </ul>
          )}>
          <Button onClick={pushAll} disabled={bulkBusy}>{bulkBusy ? "Envoi…" : fresh.length > 1 ? `Signaler les ${fresh.length}` : "Signaler"}</Button>
          <Button variant="outline" aria-expanded={list === "fresh"} onClick={() => setList(list === "fresh" ? null : "fresh")}>{list === "fresh" ? "Replier" : "Voir"}</Button>
        </TodoRow>
      )}

      {old.length > 0 && (
        <TodoRow testid="no-impression-old" title={`${many(old.length, "article ancien", "articles anciens")} encore à découvrir par Google`} text="À rediriger, à sortir de l'index ou à garder : un choix par article."
          below={list === "old" && (
            <div className="mt-4">
            <p className="mb-2 text-sm text-muted-foreground" data-testid="no-impression-set-aside">Touchez un article pour choisir. {(asideTotal > 0 || keptCount > 0) && `Hors liste, par choix : ${aside}.`}</p>
            <ul className="text-sm max-h-[28rem] overflow-y-auto">
              {old.map((a) => {
                const open = openSlug === a.slug;
                return (
                  <li key={a.slug} className="border-b border-border/40">
                    <button type="button" aria-expanded={open} onClick={() => { setOpenSlug(open ? null : a.slug); setTarget(""); }}
                      className="w-full min-h-11 flex items-center justify-between gap-2 text-left">
                      <span className="font-mono text-xs truncate flex-1 min-w-0">/actualites/{a.slug}</span>
                      <span className="text-xs text-muted-foreground shrink-0">{dateOf(a)}</span>
                    </button>
                    {open && (
                      <div className="pb-3 space-y-2" data-testid="no-impression-choices">
                        <p className="text-sm font-medium">{a.title}</p>
                        <div className="flex flex-col sm:flex-row gap-2">
                          <label className="sr-only" htmlFor={`cible-${a.slug}`}>Article cible de la redirection</label>
                          <select id={`cible-${a.slug}`} value={target} onChange={(e) => setTarget(e.target.value)}
                            className="min-h-11 flex-1 min-w-0 rounded-md border border-input bg-background px-2 text-sm">
                            <option value="">Rediriger vers un article vu par Google…</option>
                            {targets.map((t) => (
                              <option key={t.slug} value={t.slug}>{t.title} ({t.impressions.toLocaleString("fr-FR")} impressions)</option>
                            ))}
                          </select>
                          <Button size="sm" className="min-h-11" disabled={!target || busy === a.slug} onClick={() => redirect(a.slug)}>Rediriger</Button>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <Button size="sm" variant="outline" className="min-h-11" disabled={busy === a.slug} onClick={() => noindex(a.slug)}>Sortir de l'index</Button>
                          <Button size="sm" variant="outline" className="min-h-11" disabled={busy === a.slug} onClick={() => keep(a.slug)}>Garder</Button>
                          <Button size="sm" variant="ghost" className="min-h-11" asChild>
                            <a href={`https://guardiens.fr/actualites/${a.slug}`} target="_blank" rel="noreferrer">Lire l'article</a>
                          </Button>
                        </div>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
            </div>
          )}>
          <Button variant="outline" aria-expanded={list === "old"} onClick={() => setList(list === "old" ? null : "old")}>{list === "old" ? "Replier" : "Les trier"}</Button>
        </TodoRow>
      )}
    </>
  );
}
