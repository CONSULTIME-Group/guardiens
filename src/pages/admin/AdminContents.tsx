/** Lot OUT4 : une page « Contenus » à la place de sept listes. Ce qui se décide, ce que chaque contenu amène, les textes à relire. */
import { useState, type ReactNode } from "react";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { Link } from "@/lib/router-compat";
import { supabase } from "@/integrations/supabase/client";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { ErrorState, LoadingState } from "@/components/admin/ui";
import { DecisionLine, GuideRequestLines, PILL } from "@/components/admin/contents/GuideRequests";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useContentActions, useContentRows, useContentsBoard } from "@/hooks/useContents";
import { useMissingBreeds } from "@/hooks/useMissingBreeds";
import {
  alertTarget, boardHeadline, capital, consentText, dayLabel, excerptText, fr, KINDS, ruleLabel, searchRows, STATE_TEXT,
} from "@/lib/admin/contents";
import { PET_SPECIES_LABELS } from "@/lib/petLabels";

const PANEL = "rounded-2xl border border-border bg-card px-4 pb-2 pt-4 sm:px-6 sm:pt-5";
const LINK = "inline-flex min-h-11 items-center rounded text-base font-semibold text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";
const Panel = ({ title, intro, children }: { title: string; intro?: string; children: ReactNode }) => (
  <section className={`${PANEL} min-w-0`} aria-label={title}>
    <h2 className="font-heading text-xl font-semibold text-foreground sm:text-[22px]">{title}</h2>
    {intro && <p className="mt-1 text-[15px] text-muted-foreground">{intro}</p>}
    {children}
  </section>
);

const Results = ({ query }: { query: string }) => {
  const { data, isError, refetch } = useContentRows(undefined, true);
  if (isError && !data) return <ErrorState detail="Recherche" onRetry={() => void refetch()} />;
  if (!data) return <LoadingState label="Recherche…" />;
  const found = searchRows(data, query);
  return (
    <Panel title={found.length > 1 ? `${found.length} pages trouvées` : found.length === 1 ? "1 page trouvée" : "Pages trouvées"}>
      {found.length === 0 ? <p className="py-4 text-base text-foreground" role="status">Aucune page pour « {query.trim()} ». Essayez un mot plus court.</p> : (
        <ul className="mt-1 divide-y divide-border">
          {found.slice(0, 40).map((r) => (
            <li key={`${r.kind}-${r.id}`} className="flex items-center justify-between gap-4 py-3">
              <div className="min-w-0">
                <a href={r.path} target="_blank" rel="noopener" className="text-[17px] font-semibold text-foreground underline underline-offset-4">{r.label}</a>
                <p className="text-[15px] text-muted-foreground"><Link to={KINDS[r.kind].to} className="underline-offset-4 hover:underline">{KINDS[r.kind].title}</Link>{STATE_TEXT[r.state] ? ` · ${STATE_TEXT[r.state]}` : ""}</p>
              </div>
              {r.kind !== "faq" && <span className="shrink-0 text-base tabular-nums text-foreground"><strong>{fr(r.visits)}</strong> visite{r.visits > 1 ? "s" : ""}</span>}
            </li>
          ))}
        </ul>
      )}
      {found.length > 40 && <p className="py-3 text-[15px] text-muted-foreground">Les 40 plus vues. Précisez la recherche pour voir les autres.</p>}
    </Panel>
  );
};

const AdminContents = () => {
  const { data, isError, refetch } = useContentsBoard();
  const breeds = useMissingBreeds();
  const { refresh } = useContentActions();
  const [query, setQuery] = useState("");
  const [allAlerts, setAllAlerts] = useState(false);
  const accept = useMutation({
    mutationFn: async (id: number) => {
      const { error } = await supabase.rpc("admin_accept_content_alert" as never, { p_id: id } as never);
      if (error) throw error;
    },
    onSuccess: () => { toast.success("Noté : ce passage ne sera plus signalé."); void refresh(); },
    onError: () => toast.error("Le passage reste signalé : la réponse n'a pas été enregistrée."),
  });

  // Une race se décide quand une annonce en ligne la porte ; les autres attendent dans « Fiches de race ».
  const races = (breeds.data?.missing ?? []).filter((m) => m.liveSits > 0);
  const guides = data?.guides ?? [];
  const waiting = data?.consents.waiting ?? 0;
  const decisions = races.length + guides.filter((g) => !g.creating).length + (waiting > 0 ? 1 : 0);
  const head = data && !breeds.isLoading ? boardHeadline(data, decisions) : null;
  const alerts = data?.alerts ?? [];

  return (
    <div className="mx-auto max-w-[1160px]">
      <AdminPageHeader title="Contenus" />
      <p className="mb-6 max-w-[680px] text-[17px] leading-relaxed text-foreground sm:text-lg" data-testid="contents-headline">
        {head ? <><strong>{head.lead}</strong> {head.detail}</> : isError ? "Les listes restent ouvertes, l'état se relira." : "Lecture des contenus…"}
      </p>
      <label className="mb-6 block">
        <span className="text-base font-semibold text-foreground">Trouver une page</span>
        <Input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Lyon, whippet, Noël" className="mt-1.5 h-12 rounded-full px-5 text-base" />
      </label>
      {query.trim().length > 1 ? <Results query={query} /> : (
        <div className="grid gap-5">
          {isError && !data && <ErrorState detail="Contenus" onRetry={() => void refetch()} />}
          {!data && !isError && <LoadingState />}
          {(races.length > 0 || guides.length > 0 || waiting > 0) && (
            <Panel title="À décider">
              <ul className="divide-y divide-border">
                {races.map((m) => (
                  <DecisionLine key={`${m.species}-${m.key}`} title={`${capital(m.displayBreed)}, une fiche à écrire`}
                    text={`${m.liveSits > 1 ? `${m.liveSits} annonces en ligne ont` : "Une annonce en ligne a"} cet animal (${(PET_SPECIES_LABELS[m.species] ?? "animal").toLowerCase()}).`}>
                    <Button asChild size="sm" className={PILL}><Link to={`/admin/breeds?race=${encodeURIComponent(m.displayBreed)}&espece=${m.species}`}>Préparer la fiche</Link></Button>
                  </DecisionLine>
                ))}
                <GuideRequestLines guides={guides} />
                {data && waiting > 0 && (
                  <DecisionLine title={waiting > 1 ? `${waiting} associations sans réponse notée` : "1 association sans réponse notée"} text={consentText(data.consents)}>
                    <Button asChild variant="outline" className={PILL}><Link to="/admin/associations">{waiting > 1 ? `Voir les ${waiting}` : "La voir"}</Link></Button>
                  </DecisionLine>
                )}
              </ul>
            </Panel>
          )}

          {data && (
            <Panel title="Ce que chaque contenu amène" intro="Premières pages vues par les visiteurs, sur 28 jours.">
              <table className="mt-2 w-full text-base">
                <thead className="text-[13px] text-muted-foreground max-sm:sr-only">
                  <tr><th scope="col" className="sr-only">Contenu</th><th scope="col" className="pb-2 text-right font-medium">En ligne</th><th scope="col" className="pb-2 text-right font-medium">Visites</th><th scope="col" className="pb-2 text-right font-medium">par Google</th><th scope="col" className="pb-2 text-right font-medium">par une IA</th></tr>
                </thead>
                <tbody>
                  {data.kinds.map((k) => (
                    <tr key={k.kind} className="border-t border-border tabular-nums" data-testid="content-kind">
                      <th scope="row" className="py-1.5 pr-3 text-left font-normal">
                        <Link to={KINDS[k.kind].to} className="inline-flex min-h-11 items-center text-[17px] font-semibold text-foreground underline-offset-4 hover:underline">{KINDS[k.kind].title}</Link>
                        <span className="block pb-1.5 text-[15px] text-muted-foreground sm:hidden" aria-hidden="true">{fr(k.online)} en ligne, {fr(k.google)} par Google</span>
                      </th>
                      <td className="text-right max-sm:sr-only">{fr(k.online)}</td>
                      <td className="text-right text-lg font-semibold text-foreground sm:text-base">{fr(k.visits)}</td>
                      <td className="text-right max-sm:sr-only">{fr(k.google)}</td>
                      <td className="text-right max-sm:sr-only">{fr(k.ai)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Panel>
          )}

          {data && (
            <Panel title="Textes à relire" intro={data.checkedAt ? `Contrôle du ${dayLabel(data.checkedAt)}, et à chaque texte modifié.` : undefined}>
              {alerts.length === 0 ? <p className="py-4 text-[17px] font-semibold text-foreground">Aucun texte à corriger</p> : (
                <>
                  <ul className="divide-y divide-border">
                    {(allAlerts ? alerts : alerts.slice(0, 5)).map((a) => (
                      <DecisionLine key={a.id} title={`${ruleLabel(a.rule)} : ${capital(a.slug.replace(/-/g, " "))}`} text={`« ${excerptText(a.excerpt)} »`}>
                        <Button asChild variant="outline" className={PILL}><Link to={alertTarget(a)} aria-label={`Corriger ${a.slug}`}>Corriger</Link></Button>
                        <ConfirmDialog
                          trigger={<Button variant="outline" className={PILL} disabled={accept.isPending}>C'est juste</Button>}
                          title="Garder ce passage tel quel ?"
                          description="Il ne sera plus signalé. S'il change, le contrôle le relira."
                          confirmLabel="Garder"
                          onConfirm={() => accept.mutate(a.id)}
                        />
                      </DecisionLine>
                    ))}
                  </ul>
                  {alerts.length > 5 && <button type="button" className={LINK} aria-expanded={allAlerts} onClick={() => setAllAlerts(!allAlerts)}>{allAlerts ? "Replier" : `Voir les ${alerts.length - 5} suivants`}</button>}
                </>
              )}
            </Panel>
          )}
        </div>
      )}
    </div>
  );
};

export default AdminContents;
