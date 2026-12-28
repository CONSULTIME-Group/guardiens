/** Lot ALM1 : où Alma aide, ce qu'elle dit d'elle-même, et qui la masque. */
import { useState } from "react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ErrorState, LoadingState } from "@/components/admin/ui";
import { PANEL } from "@/components/admin/traffic/TrafficParts";
import { useAlmaBoard } from "@/hooks/useAlmaBoard";
import { peopleCount, recentTalks, type AlmaPeriod } from "@/lib/admin/almaBoard";
import { calendarDate } from "@/lib/calendarDate";

const s = (n: number) => (n > 1 ? "s" : "");

export const GivesTab = ({ period }: { period: AlmaPeriod }) => {
  const { data, isLoading, isError, refetch } = useAlmaBoard(period);
  const [texts, setTexts] = useState(false);
  if (isLoading) return <LoadingState />;
  if (isError || !data) return <ErrorState onRetry={() => void refetch()} />;
  const { applications: a, hides: h, said } = data;
  const talked = peopleCount(recentTalks(data));
  const max = Math.max(1, ...h.weeks.map((w) => w.n));

  return (
    <div className="space-y-6">
      <section className="max-w-3xl">
        <h2 className="font-heading text-2xl font-bold leading-tight text-foreground sm:text-3xl" data-testid="alma-gives-headline">
          {a.total === 0 ? `Aucune candidature envoyée en ${data.days} jours` : `${a.withDraft} candidature${s(a.withDraft)} sur ${a.total} ${a.withDraft > 1 ? "sont parties" : "est partie"} avec son brouillon`}
        </h2>
        <p className="mt-3 text-lg leading-relaxed text-foreground">
          En {data.days} jours, {talked} membre{s(talked)} {talked > 1 ? "lui ont" : "lui a"} parlé et {h.members} {h.members > 1 ? "l'ont" : "l'a"} masquée.
        </p>
      </section>

      <section className={`${PANEL} px-4 pb-2 pt-5 sm:px-6`}>
        <h2 className="font-heading text-xl font-bold text-foreground">Écrire avec elle, en nombre de membres</h2>
        {data.moments.length === 0 ? <p className="py-4 text-base text-foreground">Aucun usage sur la période.</p> : (
          <Table className="table-fixed">
            <TableHeader><TableRow>
              <TableHead className="w-[46%] px-0">Moment</TableHead>
              {["Vue par", "Utilisée par", "Envoyé par"].map((t) => <TableHead key={t} className="px-1 text-right sm:px-4">{t}</TableHead>)}
            </TableRow></TableHeader>
            <TableBody>
              {data.moments.map((m) => (
                <TableRow key={m.key} data-testid="alma-moment">
                  <TableCell className="px-0 text-base font-semibold">{m.label}</TableCell>
                  {[m.seen, m.used, m.sent].map((n, i) => <TableCell key={i} className="px-1 text-right text-base tabular-nums sm:px-4">{n}</TableCell>)}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </section>

      <div className="grid gap-5 lg:grid-cols-2">
        <section className={`${PANEL} px-4 py-5 sm:px-6`} data-testid="alma-said">
          <h2 className="font-heading text-xl font-bold text-foreground">Ce qu'elle dit d'elle-même</h2>
          <p className="mt-2 text-4xl font-semibold text-foreground">{said.replies} réponse{s(said.replies)}</p>
          <p className="mt-1 text-lg leading-relaxed text-foreground">pour {said.shown} texte{s(said.shown)} vu{s(said.shown)} par {said.members} membre{s(said.members)}.</p>
          {said.top.length > 0 && (
            <button type="button" aria-expanded={texts} onClick={() => setTexts(!texts)} className="min-h-11 text-base font-semibold text-primary underline-offset-2 hover:underline">
              {texts ? "Replier" : "Voir les textes les plus vus"}
            </button>
          )}
          {texts && (
            <ol className="mt-1 space-y-3">
              {said.top.map((t) => (
                <li key={t.content} className="flex justify-between gap-4 text-base text-foreground"><span>{t.content}</span><span className="shrink-0 tabular-nums text-muted-foreground">{t.n} vues</span></li>
              ))}
            </ol>
          )}
        </section>
        <section className={`${PANEL} px-4 py-5 sm:px-6`} data-testid="alma-hides">
          <h2 className="font-heading text-xl font-bold text-foreground">Ceux qui l'ont masquée</h2>
          <p className="mt-1.5 text-lg leading-relaxed text-foreground">
            {h.members} membre{s(h.members)} en {data.days} jours{h.firstDay > 0 ? `, dont ${h.firstDay} le jour de leur inscription` : ""}. {h.total} au total.
          </p>
          <div className="mt-4 flex items-end gap-3" role="img" aria-label={`Masquages par semaine : ${h.weeks.map((w) => w.n).join(", ")}`}>
            {h.weeks.map((w, i) => (
              <div key={w.week} className="flex-1 text-center">
                <p className="text-base font-semibold text-foreground">{w.n}</p>
                <div className="mt-1 rounded-t-lg bg-primary/70" style={{ height: `${Math.round((w.n / max) * 84) + 2}px` }} />
                <p className="mt-1.5 text-sm text-muted-foreground">{i === h.weeks.length - 1 ? "en cours" : format(calendarDate(w.week), "d MMM", { locale: fr })}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
