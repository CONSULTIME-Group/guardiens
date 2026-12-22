/**
 * Lot ENQ4 (22/12/2026, maquettes https://claude.ai/artifact/LoYk7RFCnpEcSWJKWY7gPL) :
 * résultats de l'enquête des premiers membres, /admin/enquete. Deux vues :
 * « Résultats » (chiffres, décisions, question par question, mots libres) et
 * « Analyse et offres » (fiches d'offre, croisements, membres et public).
 * Lecture seule : admin_survey_rows rend une ligne par répondant, tout le
 * calcul vit dans src/lib/admin/surveyAnalysis.ts.
 */
import { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { EmptyState, ErrorState, KpiTile, LoadingState } from "@/components/admin/ui";
import { Button } from "@/components/ui/button";
import { SURVEY_CLOSES_AT, SURVEY_ID } from "@/lib/memberSurvey";
import {
  MIN_READ,
  compareSources,
  completedRows,
  crossBehaviourExchange,
  crossMotifService,
  decisions,
  filterRows,
  frPercent,
  kpis,
  normalizeRows,
  offerCards,
  perDay,
  questionCatalog,
  questionStat,
  readingSentences,
  toCsv,
  type CrossTable,
  type Segment,
  type Source,
  type SurveyPayload,
} from "@/lib/admin/surveyAnalysis";

const CHIP = "min-h-11 rounded-full border px-4 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";
const chipClass = (on: boolean) => `${CHIP} ${on ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-foreground hover:border-primary/40"}`;
const WHO_LABEL: Record<Segment, string> = { tous: "Tous", proprio: "Propriétaires", gardien: "Gardiens" };
const WHO_CHIP: Record<Segment, string> = { tous: "bg-muted text-foreground", proprio: "bg-[#F6ECE3] text-[#6E4A2E]", gardien: "bg-[#E6F1EB] text-[#1F4E39]" };
const dayLabel = (iso: string) => new Date(`${iso}T12:00:00Z`).toLocaleDateString("fr-FR", { day: "numeric", month: "short", timeZone: "UTC" });

function CrossCard({ title, note, first, table }: { title: string; note: string; first: string; table: CrossTable }) {
  return (
    <section className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4" data-testid="survey-cross">
      <h2 className="text-base font-semibold">{title}</h2>
      <p className="text-xs text-muted-foreground">{note}</p>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[560px] text-sm tabular-nums">
          <thead>
            <tr className="bg-muted/40 text-xs text-muted-foreground">
              <th scope="col" className="px-3 py-2 text-left font-semibold">{first}</th>
              {table.columns.map((c) => <th key={c} scope="col" className="px-3 py-2 text-right font-semibold">{c}</th>)}
            </tr>
          </thead>
          <tbody>
            {table.rows.map((r) => (
              <tr key={r.label} className={`border-t border-border ${r.thin ? "text-muted-foreground" : ""}`}>
                <th scope="row" className="px-3 py-2 text-left font-medium">{r.label} · {r.n}{r.thin ? ", trop peu pour conclure" : ""}</th>
                {r.cells.map((c, i) => (
                  <td key={i} className={`px-3 py-2 text-right ${c.top && !r.thin ? "bg-[#E6F1EB] font-semibold text-[#1F4E39]" : ""}`}>{r.n > 0 ? `${c.pct} %` : ""}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default function AdminSurvey() {
  const [payload, setPayload] = useState<SurveyPayload | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<"resultats" | "analyse">("resultats");
  const [source, setSource] = useState<Source>("membres");
  const [segment, setSegment] = useState<Segment>("tous");
  const [withoutTeam, setWithoutTeam] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    const { data, error: rpcError } = await supabase.rpc("admin_survey_rows" as never, { p_survey: SURVEY_ID } as never);
    if (rpcError) setError(rpcError.message);
    else setPayload(data as unknown as SurveyPayload);
    setLoading(false);
  }, []);
  useEffect(() => { void load(); }, [load]);

  const all = useMemo(() => normalizeRows(payload), [payload]);
  const invited = payload?.invited ?? 0;
  const scoped = useMemo(() => filterRows(all, { source, segment, withoutTeam }), [all, source, segment, withoutTeam]);
  const done = useMemo(() => completedRows(scoped), [scoped]);
  const k = useMemo(() => kpis(scoped, invited), [scoped, invited]);
  const countOf = (s: Segment) => completedRows(filterRows(all, { source, segment: s, withoutTeam })).length;
  const countSource = (s: Source) => completedRows(filterRows(all, { source: s, segment: "tous", withoutTeam })).length;
  const members = useMemo(() => completedRows(filterRows(all, { source: "membres", segment: "tous", withoutTeam })), [all, withoutTeam]);
  const visitors = useMemo(() => completedRows(filterRows(all, { source: "public", segment: "tous", withoutTeam })), [all, withoutTeam]);
  const days = useMemo(() => perDay(scoped), [scoped]);
  const dayMax = Math.max(1, ...days.map((d) => d.n));
  const daysLeft = Math.max(0, Math.ceil((SURVEY_CLOSES_AT - Date.now()) / 86_400_000));
  const words = done.filter((r) => r.word).reverse();

  const exportCsv = () => {
    const blob = new Blob([toCsv(scoped)], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `enquete-premiers-membres-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div data-testid="admin-survey" className="space-y-6">
      <AdminPageHeader
        title="Enquête"
        description={daysLeft > 0 ? `Ce que disent les premiers membres. Ouverte jusqu'au 10 janvier 2027, ${daysLeft} jour${daysLeft > 1 ? "s" : ""} restant${daysLeft > 1 ? "s" : ""}. Résultats promis aux membres après la clôture.` : "Ce que disent les premiers membres. Close le 10 janvier 2027, résultats promis aux membres."}
        actions={<Button variant="outline" onClick={exportCsv} disabled={scoped.length === 0}>Exporter les réponses (CSV)</Button>}
      />

      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Vue">
        <button type="button" aria-pressed={view === "resultats"} onClick={() => setView("resultats")} className={chipClass(view === "resultats")}>Résultats</button>
        <button type="button" aria-pressed={view === "analyse"} onClick={() => setView("analyse")} className={chipClass(view === "analyse")} data-testid="survey-view-analyse">Analyse et offres</button>
      </div>
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Origine des réponses">
        {(["membres", "public", "tous"] as Source[]).map((s) => (
          <button key={s} type="button" aria-pressed={source === s} onClick={() => setSource(s)} className={chipClass(source === s)} data-testid={`survey-source-${s}`}>
            {s === "membres" ? "Membres" : s === "public" ? "Public" : "Membres et public"} · {countSource(s)}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Rôle">
        {(["tous", "proprio", "gardien"] as Segment[]).map((s) => (
          <button key={s} type="button" aria-pressed={segment === s} onClick={() => setSegment(s)} className={chipClass(segment === s)}>{WHO_LABEL[s]} · {countOf(s)}</button>
        ))}
        <label className="flex min-h-11 items-center gap-2 px-2 text-sm">
          <input type="checkbox" checked={withoutTeam} onChange={(e) => setWithoutTeam(e.target.checked)} className="h-[18px] w-[18px] accent-[hsl(var(--primary))]" data-testid="survey-without-team" />
          Sans les comptes de l'équipe
        </label>
      </div>

      {loading && <LoadingState />}
      {error && <ErrorState detail={error} onRetry={load} />}

      {!loading && !error && view === "resultats" && (
        <>
          {!k.readable && (
            <div role="status" className="rounded-xl border border-warning-border bg-warning-soft px-4 py-3 text-sm text-warning-foreground" data-testid="survey-early">
              Trop tôt pour lire des pourcentages : la page compte les réponses une à une jusqu'à {MIN_READ}, puis passe en pourcentages.
              {k.completed > 0 && k.owners === 0 ? " Toutes viennent de gardiens pour l'instant." : ""}
              {k.completed > 0 && k.sitters === 0 ? " Toutes viennent de propriétaires pour l'instant." : ""}
            </div>
          )}

          <section aria-label="Chiffres clés" className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <KpiTile label="Réponses complètes" value={k.completed} hint={<><span aria-hidden="true" className="mb-1.5 block h-1.5 rounded-full bg-muted"><span className="block h-1.5 rounded-full bg-primary" style={{ width: `${k.targetWidth}%` }} /></span>{k.missing > 0 ? `Seuil de lecture fixé à ${k.target}. Il en manque ${k.missing}.` : `Seuil de lecture de ${k.target} atteint.`}</>} />
            <KpiTile label="Commencées, à terminer" value={k.unfinished} hint={k.unfinished > 0 ? "Ces répondants retrouvent l'enquête à leur prochaine visite." : "Tous les parcours ouverts sont allés au bout."} />
            <KpiTile label="Part des membres invités" value={source === "public" ? "Sans objet" : frPercent(members.length, invited)} hint={source === "public" ? "Le public répond sans invitation par email." : `${members.length} réponses de membres pour ${invited.toLocaleString("fr-FR")} emails d'annonce partis.`} />
            <KpiTile label="Qui répond" value={`${k.owners} · ${k.sitters}`} hint={`${k.owners} propriétaire${k.owners > 1 ? "s" : ""} et ${k.sitters} gardien${k.sitters > 1 ? "s" : ""}.`} />
          </section>

          <section className="space-y-3">
            <h2 className="font-heading text-xl font-semibold">Les trois décisions que l'enquête doit éclairer</h2>
            <div className="grid grid-cols-1 gap-3 lg:grid-cols-3">
              {decisions(scoped).map((d) => (
                <article key={d.tag} className="flex flex-col gap-2 rounded-xl border border-border bg-card p-4" data-testid="survey-decision">
                  <div className="text-xs font-semibold tracking-wide text-[#8A5D3B]">{d.tag}</div>
                  <div className="font-heading text-xl font-semibold leading-snug">{d.head}</div>
                  <p className="text-sm leading-relaxed text-foreground/80">{d.body}</p>
                  <div className="text-xs text-muted-foreground">{d.src}</div>
                </article>
              ))}
            </div>
          </section>

          <section className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4">
            <h2 className="text-base font-semibold">Réponses complètes par jour</h2>
            {days.length === 0 ? <EmptyState>Aucune réponse complète pour ce filtre.</EmptyState> : (
              <div role="img" aria-label={`Réponses complètes par jour : ${days.map((d) => `${dayLabel(d.day)} ${d.n}`).join(", ")}`} className="flex h-32 items-end gap-1.5">
                {days.map((d) => (
                  <div key={d.day} className="flex h-32 min-w-0 flex-1 flex-col items-center justify-end gap-1">
                    <span className="text-xs tabular-nums">{d.n}</span>
                    <span className="block w-full max-w-14 rounded-t bg-primary" style={{ height: `${Math.max(4, Math.round((d.n * 78) / dayMax))}px` }} />
                    <span className="whitespace-nowrap text-[11px] text-muted-foreground">{dayLabel(d.day)}</span>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="space-y-3">
            <h2 className="font-heading text-xl font-semibold">Question par question</h2>
            <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
              {questionCatalog().filter((q) => segment === "tous" || q.who === "tous" || q.who === segment).map((q) => {
                const stat = questionStat(done, q);
                if (stat.total === 0) return null;
                return (
                  <article key={q.code} className="flex min-w-0 flex-col gap-3 rounded-xl border border-border bg-card p-4" data-testid={`survey-question-${q.code}`}>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${WHO_CHIP[q.who]}`}>{q.who === "tous" ? "Tous les répondants" : WHO_LABEL[q.who]}</span>
                      <span className="text-xs text-muted-foreground">{stat.total} réponse{stat.total > 1 ? "s" : ""}</span>
                    </div>
                    <h3 className="text-[15px] font-semibold leading-snug">{q.title}</h3>
                    <div className="flex flex-col gap-2.5">
                      {stat.rows.map((r) => (
                        <div key={r.code} className="flex flex-col gap-1">
                          <div className="flex items-baseline justify-between gap-3 text-[13.5px] leading-snug">
                            <span className={r.top ? "font-semibold" : ""}>{r.label}</span>
                            <span className={`whitespace-nowrap tabular-nums ${r.top ? "font-semibold" : ""}`}>{stat.showPct ? `${r.n} · ${r.pct} %` : r.n}</span>
                          </div>
                          <div aria-hidden="true" className="h-2 rounded bg-muted"><div className={`h-2 rounded ${r.other ? "bg-[#C9C2B5]" : r.top || !stat.showPct ? "bg-primary" : "bg-[#8DBBA3]"}`} style={{ width: `${r.width}%` }} /></div>
                        </div>
                      ))}
                    </div>
                    {stat.others.length > 0 && (
                      <details className="border-t border-border pt-2 text-[13.5px]">
                        <summary className="min-h-8 cursor-pointer font-medium text-primary">{stat.others.length > 1 ? `Lire les ${stat.others.length} réponses libres` : "Lire la réponse libre"}</summary>
                        <ul className="mt-2 flex flex-col gap-2">
                          {stat.others.map((t, i) => <li key={i} className="rounded-lg bg-muted/40 px-3 py-2 leading-relaxed">{t}</li>)}
                        </ul>
                      </details>
                    )}
                  </article>
                );
              })}
            </div>
          </section>

          <section className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4">
            <h2 className="text-base font-semibold">Un mot pour nous</h2>
            {words.length === 0 ? <p className="text-sm text-muted-foreground">Aucun mot libre laissé pour l'instant.</p> : (
              <>
                <p className="text-sm text-muted-foreground">{words.length} répondant{words.length > 1 ? "s ont" : " a"} laissé un mot à la fin de l'enquête. Les plus récents en premier.</p>
                <ul className="grid grid-cols-1 gap-2.5 lg:grid-cols-2">
                  {words.map((r) => (
                    <li key={r.id} className="rounded-lg bg-muted/40 px-3.5 py-3 text-sm leading-relaxed">
                      {r.word}
                      <span className="mt-1 block text-xs text-muted-foreground">{r.kind === "public" ? "Public" : r.side === "gardien" ? "Gardien" : "Propriétaire"} · {dayLabel((r.completedAt as string).slice(0, 10))}</span>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </section>
        </>
      )}

      {!loading && !error && view === "analyse" && (
        <>
          {done.length < MIN_READ && (
            <div role="status" className="rounded-xl border border-warning-border bg-warning-soft px-4 py-3 text-sm text-warning-foreground" data-testid="survey-analyse-early">
              {done.length} réponse{done.length > 1 ? "s" : ""} pour ce filtre : l'analyse se lit à partir de {MIN_READ}. La structure est en place, les chiffres suivront.
            </div>
          )}
          <section className="space-y-3">
            <h2 className="font-heading text-xl font-semibold">Les quatre offres candidates, classées par demande</h2>
            <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
              {offerCards(done, invited).map((o) => (
                <article key={o.code} className={`flex min-w-0 flex-col gap-3 rounded-xl border bg-card p-4 ${o.rank === 1 && done.length >= MIN_READ ? "border-primary" : "border-border"}`} data-testid="survey-offer">
                  <div className="flex items-center gap-3">
                    <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full font-heading text-lg font-bold ${o.rank === 1 && done.length >= MIN_READ ? "bg-primary text-primary-foreground" : "bg-muted text-foreground"}`}>{o.rank}</span>
                    <h3 className="flex-1 font-heading text-xl font-semibold leading-snug">{o.name}</h3>
                    <span className="font-heading text-2xl font-semibold tabular-nums">{done.length >= MIN_READ ? `${o.pct} %` : ""}</span>
                  </div>
                  <div aria-hidden="true" className="h-2 rounded bg-muted"><div className="h-2 rounded bg-primary" style={{ width: `${o.width}%` }} /></div>
                  <dl className="flex flex-col">
                    {o.lines.map((l) => (
                      <div key={l.k} className="flex flex-wrap gap-x-3 gap-y-0.5 border-t border-muted py-2 text-sm leading-relaxed">
                        <dt className="w-[118px] shrink-0 pt-0.5 text-xs font-semibold tracking-wide text-[#8A5D3B]">{l.k}</dt>
                        <dd className="min-w-[200px] flex-1 text-foreground/80">{l.v}</dd>
                      </div>
                    ))}
                  </dl>
                </article>
              ))}
            </div>
          </section>

          {readingSentences(members, visitors).length > 0 && (
            <section className="flex flex-col gap-2 rounded-xl bg-[#E6F1EB] px-5 py-4 text-[#1F4E39]" data-testid="survey-reading">
              <h2 className="text-base font-semibold">Ce que les chiffres disent</h2>
              {readingSentences(members, visitors).map((s) => <p key={s} className="text-[15px] leading-relaxed">{s}</p>)}
            </section>
          )}

          <CrossCard title="Service choisi selon la raison de l'inscription" note="Part de chaque service dans la ligne. Le plus choisi de la ligne est en vert." first="Venu pour" table={crossMotifService(done)} />
          <CrossCard title="Envie d'échange selon ce que le membre a déjà fait sur Guardiens" note="Le profil vient de la base : annonces publiées et gardes réalisées. Membres seulement." first="Profil réel" table={crossBehaviourExchange(done)} />

          <section className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4" data-testid="survey-compare">
            <h2 className="text-base font-semibold">Membres et public, service par service</h2>
            {(() => {
              const cmp = compareSources(members, visitors);
              if (!cmp.ready) return <p className="text-sm text-muted-foreground">Comparaison lisible quand les deux côtés atteignent {MIN_READ} réponses : {cmp.membersTotal} côté membres, {cmp.visitorsTotal} côté public.</p>;
              return (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[560px] text-sm tabular-nums">
                    <thead><tr className="bg-muted/40 text-xs text-muted-foreground"><th scope="col" className="px-3 py-2 text-left font-semibold">Service</th><th scope="col" className="px-3 py-2 text-right font-semibold">Membres · {cmp.membersTotal}</th><th scope="col" className="px-3 py-2 text-right font-semibold">Public · {cmp.visitorsTotal}</th><th scope="col" className="px-3 py-2 text-right font-semibold">Écart</th></tr></thead>
                    <tbody>
                      {cmp.rows.map((r) => <tr key={r.name} className="border-t border-border"><th scope="row" className="px-3 py-2 text-left font-medium">{r.name}</th><td className="px-3 py-2 text-right">{r.members} %</td><td className="px-3 py-2 text-right">{r.visitors} %</td><td className="px-3 py-2 text-right">{r.gap}</td></tr>)}
                    </tbody>
                  </table>
                </div>
              );
            })()}
          </section>
        </>
      )}
    </div>
  );
}
