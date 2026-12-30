/** Lot IMP1 : ce que les membres font après un email. Le mois, email par email, puis un email semaine par semaine. */
import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { toast } from "sonner";
import { Link, useSearchParams } from "@/lib/router-compat";
import { supabase } from "@/integrations/supabase/client";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { ErrorState, LoadingState } from "@/components/admin/ui";
import { EmailGoalSelect } from "@/components/admin/EmailGoalSelect";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { reportAdminReadError } from "@/lib/admin/readError";
import { fr } from "@/lib/admin/emailsBoard";
import {
  currentMonth, detailSentence, goalShort, headline, impactLines, inMonth, lineOf, measured, monthFrom, monthName, monthTitle, normalizeEmail, normalizeImpact, normalizeWeeks, PERSONAL, personalLines,
  resultColumn, resultCount, resultText, share, shiftMonth, usefulWeeks, volumeText, weekLabel, weekRunning, type EmailImpact, type Goal, type ImpactLine,
} from "@/lib/admin/emailImpact";

const LINK = "inline-flex min-h-11 items-center rounded text-left font-semibold text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";
const PILL = "min-h-11 shrink-0 rounded-full px-5 text-base font-semibold";
const H2 = "font-heading text-2xl font-semibold text-foreground sm:text-[28px]";
const TH = "border-b border-border px-3 pb-2.5 text-[15px] font-medium text-muted-foreground last:pr-0";
const TD = "border-b border-border px-3 py-1.5 last:pr-0";

const Dots = ({ title, on, all, before, tone }: { title: string; on: number; all: number; before: string; tone: string }) => (
  <div className={tone}>
    <h2 className="font-body text-xl font-semibold text-foreground">{title} : {all === 0 ? "aucune" : `${fr(on)} sur ${fr(all)}`}</h2>
    {all > 0 && all <= 150 && (
      <div role="img" aria-label={`${title} : ${fr(on)} sur ${fr(all)} après un clic`} className="mt-4 flex max-w-[432px] flex-wrap gap-1.5">
        {Array.from({ length: all }, (_, i) => <span key={i} className={`h-[18px] w-[18px] rounded-full border-[1.5px] border-current ${i < on ? "bg-current" : ""}`} />)}
      </div>
    )}
    <p className="mt-4 text-base text-muted-foreground">{before}</p>
  </div>
);

const Lines = ({ lines, onOpen, onGoal, saving }: { lines: ImpactLine[]; onOpen: (name: string) => void; onGoal: (name: string, goal: Goal) => void; saving: boolean }) => (
  <>
    <table className="mt-4 hidden w-full border-separate border-spacing-0 text-[17px] tabular-nums md:table">
      <thead><tr>
        <th scope="col" className={`${TH} w-[34%] !pl-0 text-left`}>Email</th><th scope="col" className={`${TH} text-left`}>On attend</th>
        <th scope="col" className={`${TH} text-right`}>Envoyés</th><th scope="col" className={`${TH} text-right`}>Ouverts</th><th scope="col" className={`${TH} text-right`}>Cliqués</th><th scope="col" className={`${TH} w-[20%] text-left`}>Dans les 7 jours</th>
      </tr></thead>
      <tbody>
        {lines.map(({ email, label, goal }) => (
          <tr key={email.name} data-testid="impact-line">
            <th scope="row" className="border-b border-border py-1.5 pr-3 text-left"><button type="button" className={LINK} onClick={() => onOpen(email.name)}>{label}</button></th>
            <td className={`${TD} text-left`}>{goal ? goalShort(goal) : <EmailGoalSelect label={`Objectif de ${label}`} value={null} disabled={saving} className="w-[150px]" onChange={(g) => onGoal(email.name, g)} />}</td>
            <td className={`${TD} text-right`}>{fr(email.sent)}</td><td className={`${TD} text-right`}>{share(email.opened, email.delivered)}</td><td className={`${TD} text-right`}>{share(email.clicked, email.delivered)}</td>
            <td className={`${TD} text-left ${resultCount(email, goal) > 0 ? "font-semibold" : "text-muted-foreground"}`}>{resultText(email, goal)}</td>
          </tr>
        ))}
      </tbody>
    </table>
    <ul className="mt-3 divide-y divide-border md:hidden">
      {lines.map(({ email, label, goal }) => (
        <li key={email.name} className="py-3">
          <button type="button" className={`${LINK} text-[17px]`} onClick={() => onOpen(email.name)}>{label}</button>
          <p className="text-[17px] font-semibold text-foreground">{resultText(email, goal)}</p>
          <p className="text-[15px] text-muted-foreground">{fr(email.sent)} envoyé{email.sent > 1 ? "s" : ""}, {share(email.opened, email.delivered)} ouverts, {share(email.clicked, email.delivered)} cliqués</p>
          {!goal && <div className="mt-2"><EmailGoalSelect label={`Objectif de ${label}`} value={null} disabled={saving} className="w-full" onChange={(g) => onGoal(email.name, g)} /></div>}
        </li>
      ))}
    </ul>
  </>
);

const Detail = ({ data, month, name, onBack, onGoal, saving }: { data: EmailImpact; month: string; name: string; onBack: () => void; onGoal: (name: string, goal: Goal) => void; saving: boolean }) => {
  const email = data.current.emails.find((e) => e.name === name) ?? normalizeEmail(name, null);
  const line = lineOf(email, data.groups);
  const { goal, label } = line;
  const [mail, setMail] = useState<string | null | undefined>(undefined);
  const weeks = useQuery({
    queryKey: ["admin_email_impact_weeks", name, month],
    queryFn: async () => {
      const { data: raw, error } = await supabase.rpc("admin_email_impact_weeks" as never, { p_name: name, p_month: month } as never);
      if (error) { reportAdminReadError("Impact, semaine par semaine", error); throw error; }
      return usefulWeeks(normalizeWeeks(name, raw), line.group);
    },
  });
  const openMail = async () => {
    setMail(null);
    const { data: res, error } = await supabase.functions.invoke("admin-preview-email", { body: { templateName: name } });
    if (error || !res?.html) { setMail(undefined); toast.error("L'aperçu de cet email n'a pas pu s'ouvrir."); return; }
    setMail(res.html as string);
  };
  const column = goal ? resultColumn(goal) : "";
  const bars: [string, number, string][] = [
    [`${fr(email.sent)} envoyés`, email.sent, "bg-primary/25"], [`${fr(email.opened)} ouverts`, email.opened, "bg-primary/45"], [`${fr(email.clicked)} cliqués`, email.clicked, "bg-primary/70"],
    ...(goal && goal !== "inform" ? [[resultText(email, goal), resultCount(email, goal), "bg-primary"] as [string, number, string]] : []),
  ];
  const cutWeek = (weeks.data ?? []).some((w) => w.week < month || shiftMonth(month, 1) < new Date(Date.parse(`${w.week}T00:00:00Z`) + 7 * 864e5).toISOString().slice(0, 10));
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-9">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button type="button" className={LINK} onClick={onBack}><ChevronLeft className="mr-1 h-4 w-4" aria-hidden="true" />Tous les emails {inMonth(month)}</button>
        {!name.startsWith("mass:") && <Button size="sm" variant="outline" className={PILL} onClick={() => void openMail()}>Voir l'email</Button>}
      </div>
      <div className="max-w-[860px]">
        <h2 className="font-heading text-3xl font-bold text-foreground sm:text-4xl">{label}</h2>
        <p className="mt-4 text-lg text-foreground" data-testid="impact-detail">{detailSentence(email, goal, month)}</p>
        {line.group && <div className="mt-4 flex flex-wrap items-center gap-3 text-base"><span>Ce que vous attendiez</span><EmailGoalSelect label="Ce que vous attendiez" value={goal} disabled={saving} onChange={(g) => onGoal(name, g)} /></div>}
      </div>
      {email.sent > 0 && (
        <ul className="grid gap-3">
          {bars.map(([text, n, tone]) => (
            <li key={text} className="grid items-center gap-x-5 gap-y-1 sm:grid-cols-[220px_1fr]">
              <span className="text-[17px] font-semibold tabular-nums">{text}</span>
              <span aria-hidden="true" className={`h-7 rounded ${n > 0 ? tone : ""}`} style={{ width: `${Math.max(n > 0 ? 0.6 : 0, Math.min(100, (n / email.sent) * 100))}%` }} />
            </li>
          ))}
        </ul>
      )}
      <section aria-labelledby="impact-semaines">
        <h2 id="impact-semaines" className={H2}>Semaine par semaine</h2>
        {weeks.isError ? <ErrorState detail="Semaine par semaine" onRetry={() => void weeks.refetch()} className="mt-4" /> : !weeks.data ? <LoadingState /> : (
          <>
            <ul className="mt-3 divide-y divide-border md:hidden">
              {weeks.data.map(({ week, email: w }) => (
                <li key={week} className="py-3">
                  <p className="text-[17px]">{weekLabel(week)}{weekRunning(week) ? ", en cours" : ""}</p>
                  {column && <p className="text-[17px] font-semibold">{resultText(w, goal)}</p>}
                  <p className="text-[15px] text-muted-foreground">{fr(w.sent)} envoyés, {fr(w.opened)} ouverts, {fr(w.clicked)} cliqués</p>
                </li>
              ))}
            </ul>
            <table className="mt-4 hidden w-full border-separate border-spacing-0 text-[17px] tabular-nums md:table">
              <thead><tr><th scope="col" className={`${TH} !pl-0 text-left`}>Semaine du</th><th scope="col" className={`${TH} text-right`}>Envoyés</th><th scope="col" className={`${TH} text-right`}>Ouverts</th><th scope="col" className={`${TH} text-right`}>Cliqués</th>{column && <th scope="col" className={`${TH} text-right`}>{column}</th>}</tr></thead>
              <tbody>
                {weeks.data.map(({ week, email: w }) => (
                  <tr key={week}>
                    <th scope="row" className="border-b border-border py-3 pr-3 text-left font-normal">{weekLabel(week)}{weekRunning(week) ? ", en cours" : ""}</th>
                    <td className={`${TD} text-right`}>{fr(w.sent)}</td><td className={`${TD} text-right`}>{fr(w.opened)}</td><td className={`${TD} text-right`}>{fr(w.clicked)}</td>{column && <td className={`${TD} text-right font-semibold`}>{fr(resultCount(w, goal))}</td>}
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}
        {cutWeek && <p className="mt-4 max-w-[760px] text-[15px] text-muted-foreground">Les semaines sont entières : celles à cheval sur deux mois comptent aussi les jours du mois voisin.</p>}
      </section>
      <Dialog open={mail !== undefined} onOpenChange={(o) => { if (!o) setMail(undefined); }}>
        <DialogContent className="max-w-2xl">
          <DialogHeader><DialogTitle>{label}</DialogTitle></DialogHeader>
          {mail ? <iframe title={`Email : ${label}`} srcDoc={mail} sandbox="" className="h-[65vh] w-full rounded-lg border border-border bg-white" /> : <LoadingState />}
        </DialogContent>
      </Dialog>
    </div>
  );
};

const PersonalList = ({ data, month, onBack, onOpen, onGoal, saving }: { data: EmailImpact; month: string; onBack: () => void; onOpen: (name: string) => void; onGoal: (name: string, goal: Goal) => void; saving: boolean }) => {
  const lines = personalLines(data);
  return (
    <div>
      <button type="button" className={LINK} onClick={onBack}><ChevronLeft className="mr-1 h-4 w-4" aria-hidden="true" />Tous les emails {inMonth(month)}</button>
      <h2 className="mt-9 font-heading text-3xl font-bold text-foreground sm:text-4xl">Messages à une seule personne</h2>
      <p className="mt-4 text-lg text-foreground">{lines.length === 0 ? `Aucun en ${monthName(month)}.` : `Écrits un par un, depuis «\u00a0Préparer un envoi\u00a0». ${fr(lines.length)} en ${monthName(month)}.`}</p>
      {lines.length > 0 && <Lines lines={lines} onOpen={onOpen} onGoal={onGoal} saving={saving} />}
    </div>
  );
};

const AdminEmailImpact = () => {
  const client = useQueryClient();
  const [params, setParams] = useSearchParams();
  const month = monthFrom(params.get("mois"));
  const name = params.get("email");
  const [all, setAll] = useState(false);
  const { data, isError, refetch } = useQuery({
    queryKey: ["admin_email_impact", month],
    queryFn: async () => {
      const { data: raw, error } = await supabase.rpc("admin_email_impact" as never, { p_month: month } as never);
      if (error) { reportAdminReadError("Impact de mes envois", error); throw error; }
      return normalizeImpact(raw);
    },
  });
  const go = (m: string, email?: string) => setParams({ mois: m.slice(0, 7), ...(email ? { email } : {}) });
  useEffect(() => { if (name) window.scrollTo?.(0, 0); }, [name]);

  const setGoal = useMutation({
    mutationFn: async (x: { name: string; goal: Goal }) => {
      const { data: n, error } = await supabase.rpc("admin_set_email_goal" as never, { p_name: x.name, p_goal: x.goal } as never);
      if (error) throw error;
      if (!n) throw new Error("aucun envoi");
    },
    onSuccess: () => { toast.success("Objectif enregistré."); void client.invalidateQueries({ queryKey: ["admin_email_impact"] }); },
    onError: () => toast.error("L'objectif n'a pas été enregistré. Réessayez."),
  });
  const onGoal = (n: string, goal: Goal) => setGoal.mutate({ name: n, goal });

  const lines = data ? impactLines(data) : null;
  const previous = data ? monthName(shiftMonth(month, -1)) : "";
  const before = (on: number, of: number) => (!measured(shiftMonth(month, -1)) ? "Premier mois mesuré en entier." : of === 0 ? `Aucune en ${previous}.` : `En ${previous}, ${fr(on)} sur ${fr(of)}.`);
  const isNow = month === currentMonth();
  return (
    <div className="mx-auto max-w-[1160px] pb-10">
      <AdminPageHeader title="Impact de mes envois" actions={!name ? (
        <>
          <Button size="icon" variant="outline" className="h-11 w-11 rounded-full" aria-label="Mois précédent" disabled={!measured(shiftMonth(month, -1))} onClick={() => go(shiftMonth(month, -1))}><ChevronLeft className="h-4 w-4" /></Button>
          <span className="min-w-[148px] text-center text-base font-semibold" aria-live="polite">{monthTitle(month)}</span>
          <Button size="icon" variant="outline" className="h-11 w-11 rounded-full" aria-label="Mois suivant" disabled={isNow} onClick={() => go(shiftMonth(month, 1))}><ChevronRight className="h-4 w-4" /></Button>
        </>
      ) : undefined} />
      {isError && !data ? <ErrorState detail="Impact de mes envois" onRetry={() => void refetch()} /> : !data || !lines ? <LoadingState /> : name === PERSONAL ? (
        <PersonalList data={data} month={month} onBack={() => go(month)} onOpen={(n) => go(month, n)} onGoal={onGoal} saving={setGoal.isPending} />
      ) : name ? (
        <Detail key={name} data={data} month={month} name={name} onBack={() => go(month)} onGoal={onGoal} saving={setGoal.isPending} />
      ) : (
        <div className="grid grid-cols-[minmax(0,1fr)] gap-10 text-foreground">
          <div className="max-w-[860px]">
            <h2 className="font-heading text-3xl font-bold leading-tight sm:text-[44px]" data-testid="impact-headline">{headline(data.current)}</h2>
            <p className="mt-5 max-w-[700px] text-lg">{volumeText(data.current, data.previous, month)}</p>
          </div>
          <div className="grid gap-9 border-t border-border pt-8 md:grid-cols-2">
            <Dots title="Candidatures" on={data.current.applications_after} all={data.current.applications} before={before(data.previous.applications_after, data.previous.applications)} tone="text-primary" />
            <Dots title="Annonces publiées" on={data.current.sits_after} all={data.current.sits} before={before(data.previous.sits_after, data.previous.sits)} tone="text-terra" />
          </div>
          {data.current.emails.length > 0 && (
            <section aria-labelledby="impact-emails">
              <h2 id="impact-emails" className={H2}>Email par email</h2>
              {lines.main.length > 0 && <Lines lines={lines.main} onOpen={(n) => go(month, n)} onGoal={onGoal} saving={setGoal.isPending} />}
              {lines.others.length > 0 && (
                <>
                  <button type="button" className={`${LINK} mt-3 text-base`} aria-expanded={all} onClick={() => setAll(!all)}>{all ? "Replier les autres emails" : `Voir tous les emails ${inMonth(month)}`}</button>
                  {all && <Lines lines={lines.others} onOpen={(n) => go(month, n)} onGoal={onGoal} saving={setGoal.isPending} />}
                </>
              )}
            </section>
          )}
          <p className="max-w-[820px] text-[15px] text-muted-foreground">
            Un résultat compte quand il arrive dans les sept jours après un clic. Pour les candidatures et les annonces, seul le dernier email cliqué compte.{isNow ? " Les emails de la dernière semaine n'ont pas encore eu leurs sept jours." : ""} Les ouvertures sont surestimées, car certaines messageries ouvrent les images toutes seules. <Link to="/admin/envois-groupes" className="font-semibold text-primary underline-offset-4 hover:underline">Préparer un envoi</Link>
          </p>
        </div>
      )}
    </div>
  );
};

export default AdminEmailImpact;
