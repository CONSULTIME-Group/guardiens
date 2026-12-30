/** Lot OUT3 : une page « Emails » à la place de cinq. Qui ne reçoit plus rien, ce qui sert, ce qui est à revoir. */
import { useState, type ReactNode } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Link } from "@/lib/router-compat";
import { supabase } from "@/integrations/supabase/client";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { ErrorState, LoadingState } from "@/components/admin/ui";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { reportAdminReadError } from "@/lib/admin/readError";
import {
  bigLine, cutHeadline, cutText, familyLines, familySentence, fr, healthText, normalizeOverview, pausedText, shareText, toReview, type CutMember,
} from "@/lib/admin/emailsBoard";

const PANEL = "rounded-2xl border border-border bg-card px-4 pb-2 pt-4 sm:px-6 sm:pt-5";
const LINK = "inline-flex min-h-11 items-center rounded text-base font-semibold text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";
const PILL = "min-h-12 shrink-0 rounded-full px-5 text-base font-semibold";
const KEY = ["admin_emails_overview"];

const Panel = ({ title, intro, children }: { title: string; intro?: string; children: ReactNode }) => (
  <section className={`${PANEL} min-w-0`} aria-label={title}>
    <h2 className="font-heading text-xl font-semibold text-foreground sm:text-[22px]">{title}</h2>
    {intro && <p className="mt-1 text-base text-foreground">{intro}</p>}
    {children}
  </section>
);
const Line = ({ title, text, action }: { title: ReactNode; text: string; action?: ReactNode }) => (
  <li className="flex flex-col items-start gap-x-7 gap-y-2.5 py-3.5 sm:flex-row sm:items-center sm:justify-between">
    <div className="min-w-0"><div className="text-[17px] font-semibold text-foreground">{title}</div><p className="mt-0.5 text-[15px] text-muted-foreground">{text}</p></div>
    {action}
  </li>
);

const AdminEmailsHome = () => {
  const client = useQueryClient();
  const { data, isError, refetch } = useQuery({
    queryKey: KEY,
    staleTime: 0,
    refetchOnMount: "always",
    queryFn: async () => {
      const { data: raw, error } = await supabase.rpc("admin_emails_overview" as never);
      if (error) { reportAdminReadError("Emails", error); throw error; }
      return normalizeOverview(raw);
    },
  });
  const [mail, setMail] = useState<{ label: string; html: string | null } | null>(null);
  const [filing, setFiling] = useState(false);

  const retry = useMutation({
    mutationFn: async (m: CutMember) => {
      const { data: done, error } = await supabase.rpc("admin_retry_member_email" as never, { p_user_id: m.id } as never);
      if (error) throw error;
      return done as unknown as boolean;
    },
    onSuccess: (done, m) => {
      if (done) toast.success(`${m.name || "Ce membre"} reçoit à nouveau nos emails. Trois retours de suite les couperaient encore.`);
      else toast.message("Cette adresse n'est plus coupée.");
      void client.invalidateQueries({ queryKey: KEY });
    },
    onError: () => toast.error("L'adresse reste coupée : le nouvel essai n'a pas été enregistré."),
  });

  const file = useMutation({
    mutationFn: async (ids: string[]) => {
      let ko = 0;
      for (const id of ids) {
        const { error } = await supabase.functions.invoke("cancel-mass-email", { body: { campaign_id: id } });
        if (error) ko++;
      }
      return { ok: ids.length - ko, ko };
    },
    onSuccess: ({ ok, ko }) => {
      if (ko === 0) toast.success(ok > 1 ? `${ok} diffusions classées` : "Diffusion classée");
      else toast.error(`${ok} classée${ok > 1 ? "s" : ""}, ${ko} en échec. Réessayez.`);
      setFiling(false);
      void client.invalidateQueries({ queryKey: KEY });
    },
  });

  const openMail = async (name: string, label: string) => {
    setMail({ label, html: null });
    const { data: res, error } = await supabase.functions.invoke("admin-preview-email", { body: { templateName: name } });
    if (error || !res?.html) { setMail(null); toast.error("L'aperçu de cet email n'a pas pu s'ouvrir."); return; }
    setMail({ label, html: res.html as string });
  };

  const health = data ? healthText(data.health) : null;
  const lines = data ? familyLines(data.templates) : [];
  const review = data ? toReview(data) : [];
  const paused = data ? pausedText(data.paused) : null;
  const rest = data ? [
    { to: "/admin/emails/impact", label: "Impact de mes envois", state: "Ce que les membres font après un email" },
    { to: "/admin/nurturing", label: "Parcours automatiques", state: `${data.journeys} en marche` },
    { to: "/admin/emails-transactionnels", label: "Modèles et essais", state: `${data.templates.length} modèles utilisés sur 30 jours` },
    { to: "/admin/emails/etat", label: "Adresses bloquées", state: `${fr(data.blocked.total)}, dont ${fr(data.blocked.deleted)} compte${data.blocked.deleted > 1 ? "s" : ""} supprimé${data.blocked.deleted > 1 ? "s" : ""}` },
  ] : [];

  return (
    <div className="mx-auto max-w-[1160px]">
      <AdminPageHeader title="Emails" />
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between lg:gap-14">
        <p className="max-w-[640px] text-[17px] leading-relaxed text-foreground sm:text-lg" data-testid="emails-headline">
          {health && data
            ? <><strong className={health.ok ? undefined : "text-destructive"}>{health.text}</strong> {cutHeadline(data.cut.length)}</>
            : isError ? "Les outils restent ouverts, l'état se relira." : "Lecture de l'état des envois…"}
        </p>
        <Button asChild size="sm" className={PILL}><Link to="/admin/envois-groupes">Préparer un envoi</Link></Button>
      </div>
      {isError && !data && <ErrorState detail="Emails" onRetry={() => void refetch()} className="mb-6" />}
      {!data && !isError && <LoadingState />}
      {data && (
        <div className="grid gap-5">
          {data.cut.length > 0 && (
            <Panel title={`${data.cut.length} membre${data.cut.length > 1 ? "s" : ""} à retrouver`} intro="À la prochaine visite, le site demande de vérifier l'adresse. Vous pouvez aussi réessayer tout de suite.">
              <ul className="mt-2 divide-y divide-border">
                {data.cut.map((m) => (
                  <Line key={m.id} text={cutText(m)}
                    title={<Link to={`/admin/users?user=${m.id}`} className="underline-offset-4 hover:underline">{m.name || "Membre sans prénom"}</Link>}
                    action={<Button size="sm" variant="outline" className={PILL} aria-label={`Réessayer pour ${m.name || "ce membre"}`} disabled={retry.isPending} onClick={() => retry.mutate(m)}>Réessayer</Button>} />
                ))}
              </ul>
            </Panel>
          )}

          <Panel title="Ce qui sert, sur 30 jours" intro={familySentence(lines) || undefined}>
            {lines.length === 0 ? <p className="py-4 text-base text-muted-foreground">Aucun email envoyé sur 30 jours.</p> : (
              <table className="mt-3 w-full text-base">
                <thead className="text-[13px] text-muted-foreground max-sm:sr-only">
                  <tr><th scope="col" className="sr-only">Emails</th><th scope="col" className="pb-2 text-right font-medium">Envoyés</th><th scope="col" className="pb-2 text-right font-medium">Cliqués</th><th scope="col" className="pb-2 text-right font-medium">Part cliquée</th></tr>
                </thead>
                <tbody>
                  {lines.map((l) => (
                    <tr key={l.key} className="border-t border-border tabular-nums" data-testid="email-family">
                      <th scope="row" className="py-3.5 pr-3 text-left text-[17px] font-semibold text-foreground">{l.label}
                        <span className="block text-[15px] font-normal text-muted-foreground sm:hidden" aria-hidden="true">{fr(l.sent)} envoyés, {fr(l.clicked)} cliqués</span>
                      </th>
                      <td className="text-right max-sm:sr-only">{fr(l.sent)}</td>
                      <td className="text-right max-sm:sr-only">{fr(l.clicked)}</td>
                      <td className="text-right font-semibold max-sm:text-xl">{shareText(l)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </Panel>

          {(review.length > 0 || paused) && (
            <Panel title="À revoir">
              <ul className="mt-1 divide-y divide-border">
                {review.map((r) => (
                  <Line key={r.name} title={r.label} text={r.text}
                    action={<Button size="sm" variant="outline" className={PILL} onClick={() => void openMail(r.name, r.label)}>Voir l'email</Button>} />
                ))}
                {paused && <Line title={paused.title} text={paused.detail} action={<Button size="sm" variant="outline" className={PILL} onClick={() => setFiling(true)}>{data.paused.length > 1 ? `Classer les ${data.paused.length}` : "Classer"}</Button>} />}
              </ul>
            </Panel>
          )}

          <div className="grid items-start gap-5 lg:grid-cols-2">
            <Panel title="Derniers envois à tous">
              {data.big.length === 0 ? <p className="py-3 text-base text-muted-foreground">Aucun depuis quatre mois.</p> : (
                <ul className="mt-1 divide-y divide-border">
                  {data.big.map((b) => { const t = bigLine(b, data.survey_done); return <Line key={b.subject} title={t.title} text={t.detail} />; })}
                </ul>
              )}
              <Link to="/admin/envois-groupes/stats" className={LINK}>Tous les envois</Link>
            </Panel>
            <Panel title="Le reste">
              <ul className="mt-1 divide-y divide-border">
                {rest.map((r) => (
                  <li key={r.to} className="relative flex min-h-14 flex-col justify-center gap-x-5 py-1.5 hover:bg-accent/40 sm:flex-row sm:items-center sm:justify-between">
                    <Link to={r.to} className="text-[17px] font-semibold text-foreground after:absolute after:inset-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{r.label}</Link>
                    <span className="text-[15px] text-muted-foreground sm:text-right">{r.state}</span>
                  </li>
                ))}
              </ul>
            </Panel>
          </div>
        </div>
      )}

      <Dialog open={!!mail} onOpenChange={(o) => { if (!o) setMail(null); }}>
        <DialogContent className="max-w-2xl">
          <DialogHeader><DialogTitle>{mail?.label}</DialogTitle></DialogHeader>
          {mail?.html ? <iframe title={`Email : ${mail.label}`} srcDoc={mail.html} sandbox="" className="h-[65vh] w-full rounded-lg border border-border bg-white" /> : <LoadingState />}
        </DialogContent>
      </Dialog>

      <AlertDialog open={filing} onOpenChange={(o) => { if (!file.isPending) setFiling(o); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Classer {data && data.paused.length > 1 ? "ces diffusions" : "cette diffusion"} ?</AlertDialogTitle>
            <AlertDialogDescription asChild>
              <div className="space-y-2 text-base">
                <p>Les personnes qui attendaient encore ne recevront rien.</p>
                <ul className="list-disc pl-5">{data?.paused.map((p) => <li key={p.id}>{p.subject}</li>)}</ul>
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={file.isPending}>Retour</AlertDialogCancel>
            <AlertDialogAction disabled={file.isPending} onClick={(e) => { e.preventDefault(); if (data) file.mutate(data.paused.map((p) => p.id)); }}>{file.isPending ? "Classement…" : "Classer"}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default AdminEmailsHome;
