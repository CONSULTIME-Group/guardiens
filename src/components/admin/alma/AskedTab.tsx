/** Lot ALM1 : ce que les membres demandent à Alma, et les réponses à corriger. */
import { useState } from "react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { Link } from "@/lib/router-compat";
import { Button } from "@/components/ui/button";
import { ErrorState, LoadingState } from "@/components/admin/ui";
import { PANEL, TodoRow } from "@/components/admin/traffic/TrafficParts";
import { WriteToMemberDialog, type WriteToMemberTarget } from "@/pages/admin/_components/users/WriteToMemberDialog";
import { useAlmaBoard, useAlmaGestures } from "@/hooks/useAlmaBoard";
import { apology, pageName, peopleCount, recentTalks, replayStale, toCorrect, toRead, toTell, topTopics, type AlmaPeriod, type AlmaTalk } from "@/lib/admin/almaBoard";

const day = (iso: string) => format(new Date(iso), "d MMMM", { locale: fr });
const FIRST = 5;

/** La question, la réponse d'Alma et ce qui a suivi. */
const Talk = ({ t, busy, onVerdict }: { t: AlmaTalk; busy: boolean; onVerdict: (v: "juste" | "fausse") => void }) => {
  const [full, setFull] = useState(false);
  const page = pageName(t.pagePath);
  const facts = [
    page && `Posée depuis : ${page}.`,
    t.action && `Bouton proposé : ${t.action}${t.clicked ? ", touché" : ""}.`,
    t.writtenAt && `Vous avez écrit à ce membre le ${day(t.writtenAt)}.`,
  ].filter(Boolean).join(" ");
  const long = (t.answer ?? "").length > 220;
  return (
    <div className="flex flex-col gap-3 md:flex-row md:items-center md:gap-6" data-testid="alma-talk">
      <div className="min-w-0 flex-1">
        <p className="break-words text-[17px] font-semibold leading-snug text-foreground">« {t.question} »</p>
        <p className={`mt-1.5 text-base leading-relaxed text-foreground ${full ? "whitespace-pre-line" : "line-clamp-3"}`}>{full ? t.answer : (t.answer ?? "").replace(/\s+/g, " ")}</p>
        {long && <button type="button" onClick={() => setFull(!full)} aria-expanded={full} className="min-h-11 text-[15px] font-medium text-primary underline underline-offset-2">{full ? "Réduire" : "Lire toute la réponse"}</button>}
        {facts && <p className="mt-1 text-[15px] text-muted-foreground">{facts}</p>}
      </div>
      <div className="flex shrink-0 gap-2 [&>*]:min-h-11 [&>*]:flex-1 [&>*]:rounded-full md:[&>*]:flex-none">
        <Button variant="outline" disabled={busy} onClick={() => onVerdict("juste")}>Juste</Button>
        <Button variant="outline" disabled={busy} onClick={() => onVerdict("fausse")}>Fausse</Button>
      </div>
    </div>
  );
};

export const AskedTab = ({ period, onCorrect, onTest }: { period: AlmaPeriod; onCorrect: (t: AlmaTalk) => void; onTest: () => void }) => {
  const { data, isLoading, isError, refetch } = useAlmaBoard(period);
  const { review, refresh } = useAlmaGestures();
  const [busy, setBusy] = useState<string | null>(null);
  const [all, setAll] = useState(false);
  const [open, setOpen] = useState<string[]>([]);
  const [write, setWrite] = useState<WriteToMemberTarget | null>(null);
  if (isLoading) return <LoadingState />;
  if (isError || !data) return <ErrorState onRetry={() => void refetch()} />;

  const talks = recentTalks(data);
  const people = peopleCount(talks);
  const topics = topTopics(talks);
  const wrong = toCorrect(data.talks);
  const tell = toTell(data.talks);
  const reading = toRead(talks);
  const shown = all ? reading : reading.slice(0, FIRST);
  const stale = replayStale(data);
  const verdict = async (t: AlmaTalk, v: "juste" | "fausse") => {
    setBusy(t.id);
    await review(t.id, v);
    setBusy(null);
  };
  const tellMember = (t: AlmaTalk) => setWrite({
    userId: t.userId, userName: t.name, channel: "message",
    draft: { subject: "Alma s'était trompée", body: apology(t, data.corrections.find((c) => c.id === t.correctionId)) },
    context: { lines: [`Sa question, le ${day(t.at)} : « ${t.question} »`, `La réponse d'Alma : ${t.answer ?? ""}`] },
  });

  return (
    <div className="space-y-7">
      <section className="max-w-3xl">
        <h2 className="font-heading text-2xl font-bold leading-tight text-foreground sm:text-3xl" data-testid="alma-headline">
          {people === 0 ? `Personne ne lui a parlé en ${data.days} jours` : `${people} membre${people > 1 ? "s lui ont" : " lui a"} parlé en ${data.days} jours`}
        </h2>
        {topics.length > 0 && (
          <p className="mt-3 text-lg leading-relaxed text-foreground">
            Surtout pour {topics.map((t) => `${t.label} (${t.people} membres)`).join(", ")}.
          </p>
        )}
      </section>

      {(wrong.length > 0 || tell.length > 0 || stale) && (
        <section className="space-y-3">
          <h2 className="font-heading text-xl font-bold text-foreground">Ce qu'il y a à faire</h2>
          <ul className={PANEL}>
            {wrong.map((t) => (
              <TodoRow key={t.id} testid="alma-wrong" title={`Une réponse fausse à corriger : « ${t.question} »`} text={`${t.name}${t.city ? `, ${t.city}` : ""}, le ${day(t.at)}.`}>
                <Button onClick={() => onCorrect(t)}>Corriger Alma</Button>
                <Button variant="outline" onClick={() => void verdict(t, "juste")} disabled={busy === t.id}>Elle est juste</Button>
              </TodoRow>
            ))}
            {tell.map((t) => (
              <TodoRow key={t.id} testid="alma-tell" title={`${t.name} attend la bonne réponse`} text={`Alma s'était trompée le ${day(t.at)} sur « ${t.question} ». Elle est corrigée depuis.`}>
                <Button onClick={() => tellMember(t)}>Lui écrire</Button>
              </TodoRow>
            ))}
            {stale && (
              <TodoRow testid="alma-stale" title={data.replay ? `Le test d'Alma date du ${day(data.replay.at)}` : "Alma attend son premier test"} text="Elle a changé depuis. Le test lui repose les questions déjà posées par des membres, sûreté comprise.">
                <Button variant="outline" onClick={onTest}>Relancer le test</Button>
              </TodoRow>
            )}
          </ul>
        </section>
      )}

      <section className="space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
          <h2 className="font-heading text-xl font-bold text-foreground">Les réponses à relire</h2>
          {reading.length > 0 && <p className="text-[15px] text-muted-foreground">{reading.length} personne{reading.length > 1 ? "s" : ""}, les plus récentes d'abord</p>}
        </div>
        {reading.length === 0 ? (
          <p className={`${PANEL} px-4 py-5 text-base text-foreground sm:px-6`}>Tout est relu.</p>
        ) : (
          <ul className={PANEL}>
            {shown.map((p) => {
              const [first, ...rest] = p.talks;
              const more = open.includes(p.userId);
              return (
                <li key={p.userId} className="flex flex-col gap-4 border-t border-border px-4 py-5 first:border-t-0 sm:px-6 md:flex-row md:gap-8" data-testid="alma-person">
                  <div className="shrink-0 md:w-44">
                    <Link to={`/admin/users?user=${p.userId}`} className="inline-flex min-h-11 items-center text-[17px] font-semibold text-foreground underline-offset-2 hover:underline md:min-h-0">{first.name}</Link>
                    <p className="text-[15px] text-muted-foreground">{[first.city, first.role].filter(Boolean).join(", ")}</p>
                    <p className="text-[15px] text-muted-foreground">{day(first.at)}</p>
                  </div>
                  <div className="min-w-0 flex-1 space-y-5">
                    <Talk t={first} busy={busy === first.id} onVerdict={(v) => void verdict(first, v)} />
                    {more && rest.map((t) => <Talk key={t.id} t={t} busy={busy === t.id} onVerdict={(v) => void verdict(t, v)} />)}
                    {rest.length > 0 && !more && (
                      <Button variant="outline" className="min-h-11 rounded-full" onClick={() => setOpen([...open, p.userId])}>
                        {rest.length > 1 ? `Voir ses ${rest.length} autres questions` : "Voir son autre question"}
                      </Button>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
        {reading.length > FIRST && !all && (
          <Button variant="outline" className="min-h-11 rounded-full" onClick={() => setAll(true)}>Voir les {reading.length - FIRST} autres personnes</Button>
        )}
      </section>
      <WriteToMemberDialog target={write} onClose={() => setWrite(null)} onSent={() => void refresh()} />
    </div>
  );
};
