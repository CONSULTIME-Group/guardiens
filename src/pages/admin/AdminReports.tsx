/**
 * Lot OUT2 : un signalement se lit et se tranche sur un seul écran. Le contenu visé, l'effet de chaque choix,
 * les deux emails avant leur départ ; en dessous, les signalements clos.
 */
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Link } from "@/lib/router-compat";
import { supabase } from "@/integrations/supabase/client";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { ErrorState, LoadingState, Pager, PAGE_SIZE } from "@/components/admin/ui";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { DecisionFields } from "@/components/admin/moderation/DecisionFields";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { refreshAdminBadges } from "@/hooks/useAdminBadges";
import { reportAdminReadError } from "@/lib/admin/readError";
import { createSeqGuard } from "@/lib/admin/requestSeq";
import { confirmLabel, de, reportChoices, reportContext, reportEmails, reportReasonLabel, reportTitle, type OpenReport, type ReportChoice } from "@/lib/admin/memberChecks";
import { findModerationRule } from "../../../supabase/functions/_shared/moderation-rules.ts";

const PANEL = "rounded-2xl border border-border bg-card p-5 sm:p-6";
const H2 = "font-heading text-xl font-semibold text-foreground sm:text-[22px]";

// Valeurs réelles de la table, « listing » et « user » compris (anciens signalements).
const targetTypeLabels: Record<string, string> = {
  sit: "Annonce", listing: "Annonce", user: "Profil", profile: "Profil", review: "Avis", message: "Message", perron_message: "Message de groupe",
  small_mission: "Entraide",
  mission_question: "Question d'entraide",
  outing: "Sortie",
};
const actionLabels: Record<string, string> = {
  warn: "Avertissement", hide: "Contenu masqué", suspend: "Compte suspendu", delete: "Contenu supprimé", none: "Rien à reprocher",
};

/** Lot A9 : liens vers les vues admin, jamais vers les pages membres. */
export function targetHref(targetType: string, targetId: string, conversationId?: string | null): string | null {
  switch (targetType) {
    case "user":
    case "profile": return `/admin/users?user=${targetId}`;
    case "sit":
    case "listing": return `/admin/listings?sit=${targetId}`;
    case "small_mission": return `/admin/small-missions?mission=${targetId}`;
    case "mission_question": return `/admin/small-missions`;
    case "outing": return `/admin/small-missions?tab=sorties&sortie=${targetId}`;
    case "review": return `/admin/reviews`;
    case "message": return conversationId ? `/admin/messages?conversation=${conversationId}` : `/admin/messages`;
    default: return null;
  }
}

const when = (iso: string) => new Date(iso).toLocaleString("fr-FR", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Paris" });
const LINK = "inline-flex min-h-11 items-center rounded text-base font-semibold text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

export const OpenReportCard = ({ report, onDone }: { report: OpenReport; onDone: () => void }) => {
  const [choice, setChoice] = useState<ReportChoice | "">("");
  const [ruleId, setRuleId] = useState("");
  const [facts, setFacts] = useState("");
  const [message, setMessage] = useState("");
  const [note, setNote] = useState(report.note ?? "");
  const [busy, setBusy] = useState(false);
  const measured = choice !== "" && choice !== "none";
  const ready = choice !== "" && (!measured || (!!ruleId && !!facts.trim()));
  const emails = reportEmails(report, choice, findModerationRule(ruleId)?.statement ?? null, facts.trim(), message.trim());
  const href = report.exists ? targetHref(report.type, report.target_id, report.conversation_id) : null;

  const send = async () => {
    if (!ready || busy) return;
    setBusy(true);
    try {
      const { data, error } = await supabase.functions.invoke("admin-moderate-report", {
        body: {
          report_id: report.id, action: choice, admin_note: note.trim() || undefined, member_message: measured ? message.trim() || undefined : undefined,
          rule_id: measured ? ruleId : undefined, facts: measured ? facts.trim() : undefined,
        },
      });
      if (error) throw error;
      if ((data as { error?: string } | null)?.error) throw new Error((data as { error: string }).error);
      toast.success(`${actionLabels[choice]} : signalement clos, réponse envoyée`);
      refreshAdminBadges();
      onDone();
    } catch (e) {
      console.error("admin-moderate-report failed", e);
      toast.error(`Échec : ${e instanceof Error ? e.message : "erreur serveur"}. Le signalement reste ouvert.`);
    } finally {
      setBusy(false);
    }
  };
  const later = async () => {
    setBusy(true);
    const { error } = await supabase.from("reports").update({ status: "in_progress", admin_notes: note.trim() || null }).eq("id", report.id);
    setBusy(false);
    if (error) { toast.error(`Mise de côté impossible : ${error.message}`); return; }
    toast.success("Gardé pour plus tard, il reste dans cette liste");
    refreshAdminBadges();
    onDone();
  };

  const act = <Button size="sm" className="h-12 px-6 text-base max-sm:w-full" disabled={!ready || busy} onClick={choice === "suspend" ? undefined : () => void send()}>{busy ? "En cours…" : confirmLabel(choice)}</Button>;
  return (
    <article className="grid items-start gap-5 lg:grid-cols-2" aria-label={reportTitle(report)} data-testid="open-report">
      <section className={`${PANEL} space-y-3.5 lg:col-start-1`}>
        <div>
          <h2 className={H2}>{reportTitle(report)}</h2>
          <p className="mt-1 text-[15px] text-muted-foreground">{reportContext(report)}</p>
        </div>
        {report.content && <p className="max-h-72 overflow-y-auto whitespace-pre-line text-[17px] leading-relaxed text-foreground">{`«\u00a0${report.content.trim()}\u00a0»`}</p>}
        <p className="text-[17px] leading-normal text-foreground"><strong>Signalé par {report.reporter ?? "un membre"}</strong>, le {when(report.created_at)}. Motif : {reportReasonLabel(report.reason)}.</p>
        {report.details && <p className="rounded-xl bg-muted/50 p-3 text-base text-foreground">{report.details}</p>}
        <div className="flex flex-wrap gap-x-6">
          {href && <Link to={href} className={LINK}>Voir dans l'admin</Link>}
          {report.owner_id && report.type !== "profile" && <Link to={`/admin/users?user=${report.owner_id}`} className={LINK}>Ouvrir la fiche {report.owner ? de(report.owner) : "de la personne"}</Link>}
        </div>
      </section>

      <section className={`${PANEL} space-y-5 lg:col-start-2 lg:row-span-2 lg:row-start-1`} aria-label="Décision">
        <fieldset disabled={busy}>
          <legend className="text-lg font-semibold text-foreground">Votre décision</legend>
          <div className="mt-1 divide-y divide-border">
            {reportChoices(report).map((c) => (
              <label key={c.key} className="flex cursor-pointer items-start gap-3 py-3">
                <input type="radio" name={`d-${report.id}`} value={c.key} checked={choice === c.key} onChange={() => setChoice(c.key)} className="mt-0.5 h-5 w-5 shrink-0 accent-primary" />
                <span><span className="block text-[17px] font-semibold text-foreground">{c.label}</span><span className="mt-0.5 block text-[15px] leading-snug text-muted-foreground">{c.effect}</span></span>
              </label>
            ))}
          </div>
        </fieldset>
        {measured && (
          <>
            <DecisionFields id={`r-${report.id}`} ruleId={ruleId} facts={facts} onRule={setRuleId} onFacts={setFacts} disabled={busy} />
            <div className="space-y-1.5">
              <label htmlFor={`m-${report.id}`} className="text-base font-semibold text-foreground">Un mot en plus pour {report.owner ?? "la personne"} (facultatif)</label>
              <Textarea id={`m-${report.id}`} value={message} onChange={(e) => setMessage(e.target.value)} rows={2} maxLength={2000} disabled={busy} className="text-base" />
            </div>
          </>
        )}
        <details>
          <summary className="cursor-pointer text-base font-semibold text-foreground">Note interne, pour l'équipe seule</summary>
          <Textarea aria-label="Note interne" value={note} onChange={(e) => setNote(e.target.value)} rows={2} maxLength={4000} disabled={busy} className="mt-2 text-base" />
        </details>
        <div className="hidden flex-wrap gap-2.5 lg:flex">
          {choice === "suspend" ? <ConfirmDialog trigger={act} title="Suspendre ce compte ?" description="La suspension se lève depuis la fiche du membre." confirmLabel="Suspendre" destructive onConfirm={send} /> : act}
          <Button variant="outline" className="h-12 px-6 text-base" disabled={busy} onClick={() => void later()}>Garder pour plus tard</Button>
        </div>
      </section>

      <div className="space-y-5 lg:col-start-1">
        {emails.length > 0 && (
          <section className={`${PANEL} space-y-3.5`} aria-label="Emails">
            <h2 className={H2}>{emails.length > 1 ? "Les deux emails qui partiront" : "L'email qui partira"}</h2>
            {emails.map((m, i) => (
              <div key={m.to} className={i > 0 ? "border-t border-border pt-3.5" : ""}>
                <p className="text-base font-semibold text-foreground">À {m.to}</p>
                {m.lines.map((l) => <p key={l} className="mt-1 text-base leading-normal text-foreground">{l}</p>)}
              </div>
            ))}
          </section>
        )}
        {/* Au téléphone, on relit les emails avant de confirmer. */}
        <div className="flex flex-col gap-2.5 lg:hidden">
          {choice === "suspend" ? <ConfirmDialog trigger={act} title="Suspendre ce compte ?" description="La suspension se lève depuis la fiche du membre." confirmLabel="Suspendre" destructive onConfirm={send} /> : act}
          <Button variant="outline" className="h-12 w-full text-base" disabled={busy} onClick={() => void later()}>Garder pour plus tard</Button>
        </div>
      </div>
    </article>
  );
};

interface ClosedReport { id: string; reporter_id: string; target_type: string; target_id: string; reason: string; created_at: string; resolved_at: string | null; action_taken: string | null; admin_notes: string | null }

const AdminReports = () => {
  const [open, setOpen] = useState<OpenReport[] | null>(null);
  const [closed, setClosed] = useState<ClosedReport[]>([]);
  const [who, setWho] = useState<Record<string, string>>({});
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(0);
  const [openError, setOpenError] = useState(false);
  const [closedError, setClosedError] = useState(false);
  const seq = useRef(createSeqGuard());

  const loadOpen = useCallback(async () => {
    const { data, error } = await supabase.rpc("admin_open_reports" as never);
    if (error) { reportAdminReadError("Signalements : ouverts", error); setOpenError(true); return; }
    setOpenError(false);
    setOpen((data ?? []) as unknown as OpenReport[]);
  }, []);
  const loadClosed = useCallback(async () => {
    const token = seq.current.next();
    const { data, error, count } = await supabase.from("reports").select("id, reporter_id, target_type, target_id, reason, created_at, resolved_at, action_taken, admin_notes", { count: "exact" })
      .eq("status", "resolved").order("resolved_at", { ascending: false }).order("id", { ascending: true }).range(page * PAGE_SIZE, (page + 1) * PAGE_SIZE - 1);
    if (!seq.current.isCurrent(token)) return;
    if (error) { reportAdminReadError("Signalements : clos", error); setClosedError(true); setClosed([]); return; }
    setClosedError(false);
    setClosed((data ?? []) as ClosedReport[]);
    setTotal(count ?? 0);
    const ids = [...new Set((data ?? []).map((r) => r.reporter_id))];
    if (!ids.length) return;
    const { data: people } = await supabase.from("profiles").select("id, first_name").in("id", ids);
    if (seq.current.isCurrent(token)) setWho(Object.fromEntries((people ?? []).map((p) => [p.id, p.first_name || ""])));
  }, [page]);
  useEffect(() => { void loadOpen(); }, [loadOpen]);
  useEffect(() => { void loadClosed(); }, [loadClosed]);
  const reload = () => { void loadOpen(); void loadClosed(); };

  return (
    <div className="mx-auto max-w-[1160px] space-y-6">
      <AdminPageHeader title="Signalements" />
      {openError ? <ErrorState detail="Les signalements n'ont pas pu être lus." onRetry={() => void loadOpen()} />
        : open === null ? <LoadingState />
        : open.length === 0 ? <p className="text-lg text-foreground"><strong>Aucun signalement à traiter.</strong> Le prochain arrivera ici et dans la Vue d'ensemble.</p>
        : (
          <>
            <p className="text-lg font-semibold text-foreground" data-testid="reports-headline">{open.length} signalement{open.length > 1 ? "s" : ""} à traiter</p>
            <div className="space-y-10">{open.map((r) => <OpenReportCard key={r.id} report={r} onDone={reload} />)}</div>
          </>
        )}

      <section className="rounded-2xl border border-border bg-card px-4 pb-2 pt-5 sm:px-6" aria-label="Signalements clos">
        <h2 className={H2}>Déjà clos</h2>
        {closedError ? <ErrorState detail="Les signalements clos n'ont pas pu être lus." onRetry={() => void loadClosed()} className="my-4" /> : (
          <ul className="mt-3 divide-y divide-border border-t border-border">
            {closed.map((r) => {
              const href = targetHref(r.target_type, r.target_id);
              return (
                <li key={r.id} className="space-y-1 py-3.5">
                  <p className="text-[17px] text-foreground"><strong>{targetTypeLabels[r.target_type] ?? "Contenu"}</strong>, {(r.action_taken && actionLabels[r.action_taken]?.toLowerCase()) || "clos par l'équipe"}{r.resolved_at ? `, le ${when(r.resolved_at)}` : ""}</p>
                  <p className="line-clamp-3 text-[15px] leading-normal text-muted-foreground">Signalé par {who[r.reporter_id] || "un membre"} : {reportReasonLabel(r.reason)}</p>
                  {r.admin_notes && <details><summary className="cursor-pointer text-[15px] text-foreground">Note interne</summary><p className="mt-1 whitespace-pre-line text-[15px] text-foreground">{r.admin_notes}</p></details>}
                  {href && <Link to={href} className={LINK}>Voir dans l'admin</Link>}
                </li>
              );
            })}
            {closed.length === 0 && <li className="py-4 text-base text-muted-foreground">La liste se remplira avec les premières décisions.</li>}
          </ul>
        )}
        <Pager page={page} total={total} onPage={setPage} />
      </section>
    </div>
  );
};

export default AdminReports;
