/** Lot PIL1 : onglet « Chiffres » d'Entraide & sorties. Où les besoins s'arrêtent, et ce qu'il y a à faire. */
import { useState } from "react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ErrorState, LoadingState } from "@/components/admin/ui";
import { PANEL, TodoRow } from "@/components/admin/traffic/TrafficParts";
import { WriteToMemberDialog, type WriteToMemberTarget } from "@/pages/admin/_components/users/WriteToMemberDialog";
import { useMutualAidBoard, useRefreshMutualAidBoard } from "@/hooks/useMutualAidBoard";
import { memberMessageDrafts } from "@/lib/admin/memberMessageDrafts";
import {
  emailLabel, headline, journey, leavesFirstScreen, MUTUAL_AID_PERIODS, number, reading, shortMonth, splitEmails, waitingTitle,
  type MutualAidMonth, type MutualAidPeriod, type StoppedMember,
} from "@/lib/admin/mutualAidBoard";

const day = (iso: string) => format(new Date(iso), "d MMMM", { locale: fr });
const place = (city: string) => (city ? `, à ${city}` : "");

const MonthBars = ({ months }: { months: MutualAidMonth[] }) => {
  const max = Math.max(1, ...months.map((m) => m.n));
  return (
    <figure className="m-0" data-testid="need-months">
      <ul className="flex items-end gap-2 border-b border-border sm:gap-3.5">
        {months.map((m, i) => (
          <li key={m.month} className="flex flex-1 flex-col items-center" aria-label={`${shortMonth(m.month)} : ${m.n}`}>
            <span className="text-[17px] font-semibold text-foreground" aria-hidden="true">{m.n}</span>
            <span aria-hidden="true" className={`mt-1 w-full rounded-t-lg ${i >= months.length - 2 ? "bg-primary" : "bg-primary/25"}`} style={{ height: `${Math.max(2, Math.round((m.n / max) * 132))}px` }} />
          </li>
        ))}
      </ul>
      <div className="mt-1.5 flex gap-2 text-center text-[15px] text-muted-foreground sm:gap-3.5" aria-hidden="true">
        {months.map((m) => <span key={m.month} className="flex-1">{shortMonth(m.month)}</span>)}
      </div>
      <figcaption className="mt-1.5 text-[15px] text-muted-foreground">Besoins publiés par mois, le dernier est en cours</figcaption>
    </figure>
  );
};

export const FiguresTab = ({ onSeeWaiting }: { onSeeWaiting: () => void }) => {
  const [period, setPeriod] = useState<MutualAidPeriod>(90);
  const [allEmails, setAllEmails] = useState(false);
  const [write, setWrite] = useState<WriteToMemberTarget | null>(null);
  const { data, isLoading, isError, refetch } = useMutualAidBoard(period);
  const refresh = useRefreshMutualAidBoard();

  const periods = (
    <div className="flex flex-wrap gap-2" role="group" aria-label="Période">
      {MUTUAL_AID_PERIODS.map((p) => (
        <Button key={p.label} type="button" data-look-btn="aucun" className="min-h-11 rounded-full" variant={p.value === period ? "default" : "outline"} aria-pressed={p.value === period} onClick={() => setPeriod(p.value)}>{p.label}</Button>
      ))}
    </div>
  );
  if (isLoading) return <div className="space-y-6">{periods}<LoadingState /></div>;
  if (isError || !data) return <div className="space-y-6">{periods}<ErrorState detail="Chiffres de l'entraide" onRetry={() => void refetch()} /></div>;

  const { waiting, stopped, composer, helpers } = data;
  const steps = journey(data);
  const firstScreen = leavesFirstScreen(composer);
  const { main, others } = splitEmails(data.emails);
  const emails = allEmails ? [...main, ...others] : main;
  const text = reading(data);

  const writeTo = (m: StoppedMember) => setWrite({
    userId: m.userId, userName: m.name, channel: "message",
    drafts: memberMessageDrafts("mission_stopped", { name: m.name === "Un membre" ? "" : m.name, city: m.city }),
    context: { lines: [`Dernière étape du formulaire d'entraide atteinte le ${day(m.at)}, puis plus rien.`] },
  });

  return (
    <div className="flex flex-col gap-8" data-testid="entraide-figures">
      <section className="flex flex-col gap-7 lg:flex-row lg:items-end lg:justify-between lg:gap-16">
        <div className="min-w-0 max-w-2xl flex-1">
          {periods}
          <h2 className="mt-5 font-heading text-2xl font-bold leading-tight text-foreground sm:text-3xl" data-testid="figures-headline">{headline(data)}</h2>
          {text && <p className="mt-3 text-lg leading-relaxed text-foreground" data-testid="figures-reading">{text}</p>}
        </div>
        <div className="hidden lg:block lg:w-[440px]"><MonthBars months={data.months} /></div>
      </section>

      <section className="order-2 space-y-3 lg:order-1">
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
          <h2 className="font-heading text-xl font-bold text-foreground">Du besoin au coup de main</h2>
          {data.needs.published > 1 && <p className="text-[15px] text-muted-foreground">Toujours les mêmes {number(data.needs.published)} besoins, du début à la fin</p>}
        </div>
        <ol className={`${PANEL} flex flex-col px-4 lg:flex-row lg:px-0`} data-testid="need-journey">
          {steps.map((x) => (
            <li key={x.key} className="flex items-center gap-4 border-t border-border py-3 first:border-t-0 lg:block lg:flex-1 lg:border-l lg:border-t-0 lg:px-5 lg:py-6 lg:first:border-l-0">
              <p className="w-12 shrink-0 text-3xl font-semibold leading-none text-foreground lg:w-auto lg:text-[40px]">{number(x.n)}</p>
              <div className="min-w-0 lg:mt-2">
                <p className="text-[17px] font-semibold leading-snug text-foreground">{x.label}</p>
                {x.detail && <p className="mt-0.5 text-[15px] text-muted-foreground">{x.detail}</p>}
              </div>
            </li>
          ))}
        </ol>
      </section>

      {(waiting.length > 0 || stopped.length > 0 || firstScreen) && (
        <section className="order-1 space-y-3 lg:order-2">
          <h2 className="font-heading text-xl font-bold text-foreground">Ce qu'il y a à faire</h2>
          <ul className={PANEL}>
            {waiting.length > 0 && (
              <TodoRow testid="figures-waiting" title={waitingTitle(waiting)}
                text={waiting.map((w) => `${w.author}${w.city ? `, à ${w.city},` : ""} a reçu celle ${w.helper ? `de ${w.helper} ` : ""}le ${day(w.since)}.`).join(" ")}>
                <Button onClick={onSeeWaiting}>{waiting.length > 1 ? `Voir ces ${waiting.length} besoins` : "Voir ce besoin"}</Button>
              </TodoRow>
            )}
            {stopped.length > 0 && (
              <TodoRow testid="figures-stopped"
                title={stopped.length > 1 ? `${stopped.length} membres se sont arrêtés à la dernière étape du formulaire` : "Un membre s'est arrêté à la dernière étape du formulaire"}
                text={stopped.map((m) => `${m.name}${place(m.city)}, le ${day(m.at)}.`).join(" ")}>
                {stopped.slice(0, 3).map((m) => <Button key={m.userId} variant="outline" onClick={() => writeTo(m)}>Écrire à {m.name}</Button>)}
              </TodoRow>
            )}
            {firstScreen && (
              <TodoRow testid="figures-first-screen" title={`${composer.leftFirst} membres sur ${composer.opened} quittent le formulaire dès le premier écran`}
                text={`Sur 30 jours. ${composer.published === 0 ? "Aucun n'a publié." : composer.published === 1 ? "1 a publié son besoin." : `${composer.published} ont publié leur besoin.`} Rien à faire de votre côté : l'arrivée en trois portes, en ligne depuis le 22 décembre, doit faire baisser ce nombre.`} />
            )}
          </ul>
        </section>
      )}

      <section className="order-3 space-y-3 lg:hidden">
        <h2 className="font-heading text-xl font-bold text-foreground">Mois par mois</h2>
        <MonthBars months={data.months} />
      </section>

      <section className="order-4 space-y-3">
        <h2 className="font-heading text-xl font-bold text-foreground">Les personnes prêtes à aider</h2>
        <div className={`${PANEL} flex flex-col gap-3 px-4 py-5 sm:px-6 md:flex-row md:items-center md:gap-14`}>
          <p className="shrink-0 text-lg text-foreground"><span className="text-[40px] font-semibold leading-none">{number(helpers.total)}</span> membre{helpers.total > 1 ? "s" : ""}</p>
          <p className="text-lg leading-relaxed text-foreground">
            <strong className="font-semibold">{number(helpers.recent)} {helpers.recent > 1 ? "sont venus" : "est venu"} ces 30 derniers jours.</strong>{" "}
            {number(helpers.described)} {helpers.described > 1 ? "ont" : "a"} écrit une phrase sur ce qu'ils savent faire.{" "}
            {helpers.joined > 0 && `Parmi les ${number(helpers.joined)} inscrits de ces 30 jours, ${number(helpers.joinedReady)} ${helpers.joinedReady > 1 ? "sont prêts" : "est prêt"} à aider.`}
          </p>
        </div>
      </section>

      <section className="order-5 space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
          <h2 className="font-heading text-xl font-bold text-foreground">Les emails</h2>
          <p className="text-[15px] text-muted-foreground">30 derniers jours</p>
        </div>
        <div className={`${PANEL} px-4 py-2 sm:px-6`}>
          {emails.length === 0 ? <p className="py-3 text-base text-foreground">Aucun email d'entraide parti ces 30 derniers jours.</p> : (
            <Table>
              <TableHeader><TableRow>
                <TableHead className="w-[46%] px-0">Email</TableHead>
                {["Reçus", "Ouverts", "Cliqués"].map((t) => <TableHead key={t} className="px-1 text-right sm:px-4">{t}</TableHead>)}
              </TableRow></TableHeader>
              <TableBody>
                {emails.map((e) => (
                  <TableRow key={e.template} data-testid="figures-email">
                    <TableCell className="px-0 text-base text-foreground">{emailLabel(e.template)}</TableCell>
                    {[e.received, e.opened, e.clicked].map((n, i) => <TableCell key={i} className="px-1 text-right text-base tabular-nums sm:px-4">{number(n)}</TableCell>)}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
          {others.length > 0 && (
            <Button variant="link" className="min-h-11 px-0" aria-expanded={allEmails} onClick={() => setAllEmails(!allEmails)}>
              {allEmails ? "Voir moins d'emails" : others.length > 1 ? `Voir les ${others.length} autres emails d'entraide` : "Voir l'autre email d'entraide"}
            </Button>
          )}
        </div>
      </section>
      <WriteToMemberDialog target={write} onClose={() => setWrite(null)} onSent={refresh} />
    </div>
  );
};
