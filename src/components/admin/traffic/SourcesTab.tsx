/** Lot TRF-7 : « D'où ils viennent ». Ce qui a changé, ce qu'il y a à faire, puis chaque source. */
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ErrorState, LoadingState } from "@/components/admin/ui";
import { ShortLinkBuilder } from "@/components/admin/ChannelLeadsCard";
import { TRAFFIC_BOARD_KEY, useTrafficBoard } from "@/hooks/useTrafficBoard";
import { supabase } from "@/integrations/supabase/client";
import { calendarDate } from "@/lib/calendarDate";
import { fmt, isDown, some, sourceLabel, sourceRows, trafficHeadline, trafficTodos, visitsPerSignup } from "@/lib/admin/trafficBoard";
import type { TrafficPeriod } from "@/lib/admin/trafficPeriod";
import { cn } from "@/lib/utils";
import { PANEL, TodoRow } from "./TrafficParts";

const ADS_URL: Record<string, string> = { google_ads: "https://ads.google.com", facebook_ads: "https://adsmanager.facebook.com" };
const weekDay = (monday: string) => new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short" }).format(calendarDate(monday));

export const SourcesTab = ({ period, onSeeArrivals }: { period: TrafficPeriod; onSeeArrivals: () => void }) => {
  const qc = useQueryClient();
  const board = useTrafficBoard(period);
  const [linkFor, setLinkFor] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (board.isLoading) return <LoadingState />;
  if (board.isError || !board.data) return <ErrorState onRetry={() => void board.refetch()} />;
  const b = board.data;
  const head = trafficHeadline(b);
  const todos = trafficTodos(b);
  const rows = sourceRows(b);
  const returning = b.channels.find((c) => c.channel === "retour_membre")?.visits ?? 0;
  const top = Math.max(1, ...b.weeks.map((w) => w.signups));
  const recent = b.days === null ? b.weeks.length : Math.round(b.days / 7);

  const pause = async (channel: string, paused: boolean) => {
    if (busy) return;
    setBusy(true);
    const { error } = await (supabase.rpc as any)("admin_pause_traffic_source", { p_channel: channel, p_paused: paused });
    setBusy(false);
    if (error) { toast.error("Enregistrement impossible, réessayez."); return; }
    void qc.invalidateQueries({ queryKey: TRAFFIC_BOARD_KEY });
    if (paused) toast.success(`Arrêt noté. ${sourceLabel(channel)} reviendra ici à sa prochaine visite.`, { action: { label: "Annuler", onClick: () => void pause(channel, false) } });
  };

  return (
    <div className="space-y-8" data-testid="traffic-sources">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <h2 className="font-heading text-2xl font-bold leading-tight text-foreground sm:text-3xl" data-testid="traffic-headline">{head.title}</h2>
          {head.text && <p className="mt-3 text-lg leading-relaxed text-foreground">{head.text}</p>}
        </div>
        {b.weeks.length > 0 && (
          <figure className="w-full shrink-0 lg:w-[420px]" data-testid="traffic-weeks">
            <ol className="flex h-40 items-end gap-2 border-b border-border sm:gap-3">
              {b.weeks.map((w, i) => (
                <li key={w.monday} className="flex h-full flex-1 flex-col justify-end text-center">
                  <span className="mb-1 text-[15px] font-semibold tabular-nums text-foreground">{fmt(w.signups)}</span>
                  <span aria-hidden="true" className={cn("block rounded-t-lg", i >= b.weeks.length - recent ? "bg-primary" : "bg-primary/25")} style={{ height: `${Math.max(2, (w.signups / top) * 76)}%` }} />
                </li>
              ))}
            </ol>
            <div aria-hidden="true" className="mt-1 flex gap-2 text-center text-sm text-muted-foreground sm:gap-3">{b.weeks.map((w) => <span key={w.monday} className="flex-1">{weekDay(w.monday)}</span>)}</div>
            <figcaption className="mt-1 text-sm text-muted-foreground">Inscrits par semaine complète, du lundi au dimanche</figcaption>
          </figure>
        )}
      </div>

      <section className="space-y-3">
        <h2 className="font-heading text-xl font-bold text-foreground">Ce qu'il y a à faire</h2>
        <ul className={PANEL}>
          {todos.length === 0 && <TodoRow title="Chaque source tient son rythme." testid="traffic-calm" />}
          {todos.map((t) => (
            <TodoRow key={t.key} title={t.title} text={t.text}>
              {t.kind === "publication" && <Button onClick={() => setLinkFor(t.channel)}>Créer un lien de publication</Button>}
              {t.kind === "stopped" && <Button variant="outline" asChild><a href={ADS_URL[t.channel]} target="_blank" rel="noreferrer">Ouvrir {sourceLabel(t.channel)}</a></Button>}
              {t.kind === "stopped" && <Button variant="outline" disabled={busy} onClick={() => void pause(t.channel, true)}>Arrêt voulu</Button>}
              {(t.kind === "search" || (t.kind === "best" && ["ia", "recherche_naturelle"].includes(t.channel))) && <Button variant="outline" onClick={onSeeArrivals}>Voir les pages d'arrivée</Button>}
            </TodoRow>
          ))}
        </ul>
      </section>

      <section className={`${PANEL} px-4 pb-4 pt-5 sm:px-6`}>
        <h2 className="font-heading text-xl font-bold text-foreground">Toutes les sources</h2>
        <table className="mt-3 hidden w-full text-[15px] md:table" data-testid="traffic-table">
          <thead>
            <tr className="align-bottom text-sm text-muted-foreground [&>th]:py-2 [&>th]:font-medium">
              <th scope="col" className="text-left">Source</th>
              <th scope="col" className="text-right">Inscrits</th>
              {b.compareSources && <th scope="col" className="text-right">Les {b.days} jours d'avant</th>}
              <th scope="col" className="text-right">Visites pour un inscrit</th>
              <th scope="col" className="text-right">Propriétaires qui ont publié,<br />depuis le 12 novembre</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.key} className="border-t border-border tabular-nums [&>td]:py-3 [&>td]:text-right">
                <th scope="row" className="py-3 text-left font-semibold text-foreground">{r.label}</th>
                <td className={cn(b.compareSources && isDown({ signups: r.signups, prev_signups: r.prev }) && "font-semibold text-destructive")}>{fmt(r.signups)}</td>
                {b.compareSources && <td>{fmt(r.prev)}</td>}
                <td>{visitsPerSignup(r)}</td>
                <td>{r.owners > 0 ? `${fmt(r.published)} sur ${fmt(r.owners)}` : "0"}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="border-t-2 border-border font-semibold tabular-nums [&>td]:py-3 [&>td]:text-right">
              <th scope="row" className="py-3 text-left">Total</th>
              <td>{fmt(b.signups)}</td>
              {b.compareSources && <td>{fmt(b.prevSignups ?? 0)}</td>}
              <td />
              <td>{fmt(rows.reduce((s, r) => s + r.published, 0))} sur {fmt(rows.reduce((s, r) => s + r.owners, 0))}</td>
            </tr>
          </tfoot>
        </table>
        <ul className="mt-2 md:hidden" data-testid="traffic-cards">
          {rows.map((r) => {
            const per = visitsPerSignup(r);
            return (
              <li key={r.key} className="flex items-center justify-between gap-3 border-t border-border py-3">
                <div className="min-w-0">
                  <p className="text-[17px] font-semibold text-foreground">{r.label}</p>
                  <p className="text-sm text-muted-foreground">{/^\d/.test(per) && !per.includes("visite") ? `1 inscrit pour ${per} visites` : per}{r.owners > 0 && ` · ${fmt(r.published)} sur ${fmt(r.owners)} ont publié`}</p>
                </div>
                <div className="shrink-0 text-right tabular-nums">
                  <p className={cn("text-xl font-semibold", b.compareSources && isDown({ signups: r.signups, prev_signups: r.prev }) ? "text-destructive" : "text-foreground")}>{fmt(r.signups)}</p>
                  {b.compareSources && <p className="text-sm text-muted-foreground">avant : {fmt(r.prev)}</p>}
                </div>
              </li>
            );
          })}
        </ul>
        <p className="mt-2 text-sm text-muted-foreground">
          {returning > 0 && `${some(returning, "visite de membre déjà connecté, comptée", "visites de membres déjà connectés, comptées")} à part. `}Sous 10 inscrits, un écart entre deux sources reste une indication.
        </p>
      </section>

      <Dialog open={linkFor !== null} onOpenChange={(o) => { if (!o) setLinkFor(null); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Un lien pour votre publication</DialogTitle>
            <DialogDescription>Collez-le dans la publication : ses visites et ses inscrits se liront ici, à son nom.</DialogDescription>
          </DialogHeader>
          {linkFor && <ShortLinkBuilder channel={linkFor} label={sourceLabel(linkFor)} />}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default SourcesTab;
