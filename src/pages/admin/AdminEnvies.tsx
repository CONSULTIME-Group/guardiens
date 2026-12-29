/**
 * Lot ENV1 (29/12/2026, maquette https://claude.ai/artifact/RTWq8PfcRAumzvxupD4jHp) :
 * /admin/envies, les réponses à la lettre du troisième jour. Ce qui fait envie,
 * où lancer quelque chose, et les mots laissés. Lecture seule : les règles
 * vivent dans src/lib/admin/enviesBoard.ts.
 */
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "@/lib/router-compat";
import { supabase } from "@/integrations/supabase/client";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { EmptyState, ErrorState, LoadingState } from "@/components/admin/ui";
import { Button } from "@/components/ui/button";
import { parisDate } from "@/lib/calendarDate";
import { ENVIE_TITLE, ENVIES, type Envie } from "../../../supabase/functions/_shared/envies.ts";
import { buildAreas, countEnvies, ENVIES_DAYS, normalizeEnvies, outingToLaunch, topEnvie, type Area, type EnviesData } from "@/lib/admin/enviesBoard";

const s = (n: number) => (n > 1 ? "s" : "");
const H2 = "text-lg font-semibold text-foreground";
const SHORT: Record<Envie, string> = { coup: "Coup de main", sortie: "Sortie", projet: "Projet", garde: "Garde" };

export default function AdminEnvies() {
  const [data, setData] = useState<EnviesData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [only, setOnly] = useState<{ area: string; envie: Envie; ids: string[] } | null>(null);

  const load = useCallback(async () => {
    setError(null);
    setData(null);
    const { data: raw, error: rpcError } = await supabase.rpc("admin_member_envies", { p_days: ENVIES_DAYS });
    if (rpcError) setError(rpcError.message);
    else setData(normalizeEnvies(raw));
  }, []);
  useEffect(() => { void load(); }, [load]);

  const { areas, elsewhere } = useMemo(() => (data ? buildAreas(data) : { areas: [] as Area[], elsewhere: null }), [data]);
  const totals = useMemo(() => countEnvies(data?.rows ?? []), [data]);
  const launch = outingToLaunch(areas);
  const total = data?.rows.length ?? 0;
  const order = [...ENVIES].sort((a, b) => totals[b] - totals[a]);
  const lines = elsewhere ? [...areas, elsewhere] : areas;
  const shown = (data?.rows ?? []).filter((r) => (only ? only.ids.includes(r.id) : r.word));

  return (
    <div data-testid="admin-envies" className="space-y-8">
      <AdminPageHeader title="Envies des membres" description={`Réponses à la lettre du troisième jour, sur ${ENVIES_DAYS} jours.${data ? ` ${total} réponse${s(total)} pour ${data.sent} lettre${s(data.sent)}.` : ""}`} />

      {error && <ErrorState detail={error} onRetry={() => void load()} />}
      {!error && !data && <LoadingState />}
      {data && total === 0 && <EmptyState>{data.sent > 0 ? "Les lettres sont parties. Les premières réponses s'afficheront ici." : "La première lettre part trois jours après une inscription de propriétaire."}</EmptyState>}

      {data && total > 0 && (
        <>
          {launch && (
            <section className="flex flex-col gap-4 rounded-2xl bg-primary/10 p-5 md:flex-row md:items-center md:justify-between" data-testid="envies-launch">
              <div>
                <h2 className="font-heading text-xl font-semibold text-foreground">{launch.label} : le moment de lancer une sortie</h2>
                <p className="mt-1 text-base text-foreground/80">{launch.counts.sortie} membres proches ont envie de sortir, et aucune sortie n'est prévue à moins de 30 km.</p>
              </div>
              <Button size="lg" className="whitespace-normal" onClick={() => setOnly({ area: launch.label, envie: "sortie", ids: launch.members.filter((m) => m.envies.includes("sortie")).map((m) => m.id) })}>
                Voir ces {launch.counts.sortie} membres
              </Button>
            </section>
          )}

          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-10">
            <section className="space-y-4" aria-labelledby="envies-totaux">
              <h2 id="envies-totaux" className={H2}>Ce qui fait envie</h2>
              {order.map((e) => (
                <div key={e} data-testid={`envies-total-${e}`}>
                  <div className="flex items-baseline justify-between text-base"><span>{ENVIE_TITLE[e]}</span><strong className="font-semibold tabular-nums">{totals[e]}</strong></div>
                  <div aria-hidden="true" className="mt-1.5 h-2.5 rounded-full bg-muted"><div className="h-2.5 rounded-full bg-primary" style={{ width: `${Math.round((totals[e] / total) * 100)}%` }} /></div>
                </div>
              ))}
              <p className="text-sm text-muted-foreground">Un membre peut choisir plusieurs envies.</p>
            </section>

            <section className="min-w-0 space-y-4" aria-labelledby="envies-villes">
              <h2 id="envies-villes" className={H2}>Où lancer quelque chose</h2>
              <ul className="divide-y divide-border border-y border-border md:hidden">
                {lines.map((a, i) => {
                  const top = topEnvie(a.counts);
                  return <li key={`${a.label}-${i}`} className="flex min-h-[60px] items-center justify-between gap-3 text-base"><span className="font-semibold">{a.label}</span><span className="text-right text-muted-foreground">{top ? `${ENVIE_TITLE[top]} : ${a.counts[top]}` : `${a.members.length} réponse${s(a.members.length)}`}</span></li>;
                })}
              </ul>
              <div className="hidden overflow-x-auto rounded-xl border border-border bg-card md:block">
                <table className="w-full text-base tabular-nums">
                  <thead><tr className="text-sm text-muted-foreground"><th scope="col" className="px-4 py-3 text-left font-semibold">Autour de</th>{ENVIES.map((e) => <th key={e} scope="col" className="px-4 py-3 text-right font-semibold">{SHORT[e]}</th>)}</tr></thead>
                  <tbody>
                    {lines.map((a, i) => (
                      <tr key={`${a.label}-${i}`} className="border-t border-border">
                        <th scope="row" className="px-4 py-3 text-left font-semibold">{a.label}</th>
                        {ENVIES.map((e) => <td key={e} className={`px-4 py-3 text-right ${a !== elsewhere && topEnvie(a.counts) === e ? "bg-primary/10 font-bold" : ""}`}>{a.counts[e]}</td>)}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="text-sm text-muted-foreground">Les membres à moins de 30 km les uns des autres sont réunis.</p>
            </section>
          </div>

          <section aria-labelledby="envies-mots">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-3">
              <h2 id="envies-mots" className={H2}>{only ? `${only.area} : ${ENVIE_TITLE[only.envie].toLowerCase()}` : "Leurs mots, à lire et à répondre"}</h2>
              {only && <Button variant="outline" onClick={() => setOnly(null)}>Revenir aux mots laissés</Button>}
            </div>
            {shown.length === 0 ? <EmptyState>Aucun mot laissé sur ces {ENVIES_DAYS} jours.</EmptyState> : (
              <ul className="divide-y divide-border border-y border-border">
                {shown.map((r) => (
                  <li key={r.id} className="flex flex-col gap-1 py-4 md:flex-row md:items-center md:justify-between md:gap-6" data-testid="envies-member">
                    <div className="min-w-0">
                      {r.word && <p className="break-words text-[17px] leading-relaxed text-foreground">« {r.word} »</p>}
                      <p className="text-[15px] text-muted-foreground">{[r.name + (r.city ? `, ${r.city}` : ""), r.envies.map((e) => ENVIE_TITLE[e]).join(", "), parisDate(r.at).toLocaleDateString("fr-FR", { day: "numeric", month: "long" })].join(" · ")}</p>
                    </div>
                    <Link to={`/admin/users?user=${r.id}`} className="inline-flex min-h-11 shrink-0 items-center text-[17px] font-semibold text-primary underline underline-offset-4">Ouvrir sa fiche et lui écrire</Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}
    </div>
  );
}
