/**
 * Lot ERR3 (audit du 22/12/2026) : Erreurs. Les personnes gênées d'abord,
 * avec la suite de leur visite ; robots et essais rangés à part.
 */
import { useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useSearchParams } from "@/lib/router-compat";
import { supabase } from "@/integrations/supabase/client";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { EmptyState, ErrorState, LoadingState } from "@/components/admin/ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { copyText } from "@/lib/admin/copyText";
import { dayMonth } from "@/lib/admin/gestures";
import { reportAdminReadError } from "@/lib/admin/readError";
import { FIX_TASK_SCHEDULE_LABEL, canRequestFix, priorResolutions } from "@/lib/admin/errorPresentation";
import { buildFixBrief } from "@/lib/admin/errorFixBrief";
import { ERROR_TABS, errorHistory, errorTab, errorWhen, errorWho, headline, matchesError, normalizeErrorBoard, quietSummary, whatHappened, type BoardError, type ErrorTab } from "@/lib/admin/errorBoard";
import { WriteToMemberDialog, type WriteToMemberTarget } from "./_components/users/WriteToMemberDialog";
import { ErrorRows } from "./_components/errors/ErrorRows";
import { ErrorSheet } from "./_components/errors/ErrorSheet";

const KEY = ["admin-error-board"];
const EMPTY: Record<ErrorTab, string> = {
  regarder: "Personne n'est gêné en ce moment.", confiees: "Les erreurs confiées à Claude se suivent ici.", calme: "Aucune erreur de robot ou d'essai.", closes: "Les erreurs closes se rangent ici.",
};
const s = (n: number) => (n > 1 ? "s" : "");

const AdminErrors = () => {
  const qc = useQueryClient();
  const [params, setParams] = useSearchParams();
  const asked = params.get("tab") as ErrorTab | null;
  const tab: ErrorTab = ERROR_TABS.some((t) => t.key === asked) ? asked! : "regarder";
  const [search, setSearch] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);
  const [writing, setWriting] = useState<WriteToMemberTarget | null>(null);
  const [busy, setBusy] = useState(false);

  const board = useQuery({
    queryKey: KEY,
    queryFn: async () => {
      const { data, error } = await (supabase.rpc as any)("admin_error_board");
      if (error) { reportAdminReadError("Erreurs", error); throw error; }
      return normalizeErrorBoard(data);
    },
  });
  const rows = useMemo(() => board.data?.rows ?? [], [board.data]);
  const history = useMemo(() => errorHistory(rows, priorResolutions(rows)), [rows]);
  const refresh = () => {
    void qc.invalidateQueries({ queryKey: KEY });
    window.dispatchEvent(new Event("admin-badges-refresh"));
  };

  /** Un geste sur un ou plusieurs dossiers : écrit, annonce, relit. */
  const apply = async (targets: BoardError[], patch: Record<string, unknown>, done: string, close = true) => {
    if (targets.length === 0 || busy) return;
    setBusy(true);
    const { error } = await supabase.from("error_logs").update(patch as never).in("id", targets.map((e) => e.id));
    setBusy(false);
    if (error) { toast.error("Geste impossible pour le moment."); return; }
    toast.success(done);
    if (close) setOpenId(null);
    refresh();
  };
  const me = async () => (await supabase.auth.getUser()).data.user?.id ?? null;
  const resolve = async (list: BoardError[]) => apply(list, { resolved_at: new Date().toISOString(), resolved_by: await me() }, list.length > 1 ? `${list.length} dossiers clos.` : "Dossier clos.");
  const fix = async (list: BoardError[]) => {
    const targets = list.filter(canRequestFix);
    await apply(targets, { fix_requested_at: new Date().toISOString(), fix_requested_by: await me() }, `${targets.length > 1 ? `${targets.length} dossiers confiés` : "Dossier confié"} à Claude, reprise ${FIX_TASK_SCHEDULE_LABEL}.`);
  };
  const remove = async (e: BoardError) => {
    const { error } = await supabase.from("error_logs").delete().eq("id", e.id);
    if (error) { toast.error("Geste impossible pour le moment."); return; }
    toast.success("Dossier supprimé."); setOpenId(null); refresh();
  };
  const brief = async (e: BoardError) => {
    if (await copyText(buildFixBrief([e], { prior: history.prior }))) toast.success("Dossier copié, à coller dans une conversation Claude.");
    else toast.error("Le navigateur a refusé la copie.");
  };
  const write = (e: BoardError) => {
    if (!e.member) return;
    setOpenId(null);
    setWriting({ userId: e.member.id, userName: errorWho(e), context: { lines: [`${whatHappened(e)}, ${errorWhen(e)}.`] } });
  };

  const inTab = (t: ErrorTab) => rows.filter((e) => errorTab(e) === t);
  const count = (t: ErrorTab) => (t === "closes" ? board.data?.closedTotal ?? 0 : inTab(t).length);
  const shown = inTab(tab).filter((e) => matchesError(e, search));
  const quiet = inTab("calme");
  const sum = quietSummary(rows);
  const fixable = inTab("regarder").filter(canRequestFix);
  const month = board.data?.month;
  const actions = { history, busy, onOpen: (e: BoardError) => setOpenId(e.id), onFix: (l: BoardError[]) => void fix(l) };
  const closeQuiet = (
    <ConfirmDialog trigger={<Button variant="outline" className="min-h-11 rounded-full" disabled={busy || quiet.length === 0}>{quiet.length > 1 ? `Clore les ${quiet.length}` : "Clore"}</Button>}
      title={quiet.length > 1 ? `Clore ces ${quiet.length} dossiers ?` : "Clore ce dossier ?"} description="Aucune personne n'est concernée. Si l'une d'elles revient, un nouveau dossier s'ouvre." confirmLabel="Clore" onConfirm={() => resolve(quiet)} />
  );

  return (
    <div className="space-y-5">
      <AdminPageHeader title="Erreurs" description={board.data ? headline(board.data) : "Ce que nos membres ont pu voir de travers, et quoi en faire."} actions={
        tab === "regarder" && fixable.length > 1
          ? <Button className="min-h-11 rounded-full" disabled={busy} onClick={() => void fix(fixable)}>Confier les {fixable.length} à Claude</Button>
          : undefined
      } />
      <nav aria-label="Erreurs" className="-mx-1 flex gap-x-3.5 overflow-x-auto border-b border-border px-1 sm:gap-x-5 [scrollbar-width:none]">
        {ERROR_TABS.map((t) => (
          <button key={t.key} type="button" aria-current={tab === t.key ? "page" : undefined} onClick={() => { setSearch(""); setParams(t.key === "regarder" ? {} : { tab: t.key }, { replace: true }); }}
            className={`min-h-11 shrink-0 border-b-[3px] text-[15px] sm:text-base ${tab === t.key ? "border-primary font-semibold text-primary" : "border-transparent text-foreground"}`}>
            {t.label}{board.data ? ` · ${count(t.key)}` : ""}
          </button>
        ))}
      </nav>
      {tab === "closes" && (
        <label className="flex flex-col gap-1 text-sm text-muted-foreground sm:w-80">
          Rechercher une personne, une page ou un mot
          <Input type="search" value={search} onChange={(e) => setSearch(e.target.value)} className="h-11 rounded-full text-base" />
        </label>
      )}
      {board.isLoading ? <LoadingState /> : board.isError ? <ErrorState onRetry={() => void board.refetch()} /> : (
        <>
          {shown.length === 0 ? <EmptyState>{search ? "Aucun dossier pour cette recherche." : EMPTY[tab]}</EmptyState> : (
            <ErrorRows key={tab} rows={shown} first={tab === "closes" ? 20 : 6} offerFix={tab === "regarder"} {...actions}
              title={tab === "regarder" ? (shown.some((e) => e.audience !== "service") ? "Des personnes ont été gênées" : "Le service a signalé") : ERROR_TABS.find((t) => t.key === tab)!.label}
              hint={tab === "confiees" ? `Claude les reprend ${FIX_TASK_SCHEDULE_LABEL}. La mise en ligne reste à valider.` : tab === "calme" ? "Aucune personne concernée. Les robots se ferment seuls après 14 jours sans retour." : tab === "closes" ? "Les 200 plus récentes." : undefined} />
          )}
          {tab === "calme" && quiet.length > 0 && closeQuiet}
          {tab === "regarder" && quiet.length > 0 && (
            <section className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5 sm:px-6 md:flex-row md:items-center md:justify-between">
              <div>
                <h2 className="font-heading text-xl font-bold text-foreground">Aucune personne concernée</h2>
                <p className="mt-1 text-base text-muted-foreground">
                  {[sum.robots && `${sum.robots} vue${s(sum.robots)} par des robots`, sum.ours && `${sum.ours} par notre équipe ou pendant nos essais`, sum.outside && `${sum.outside} hors du site`].filter(Boolean).join(", ")}.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button variant="outline" className="min-h-11 rounded-full" onClick={() => setParams({ tab: "calme" }, { replace: true })}>{quiet.length > 1 ? `Voir les ${quiet.length}` : "Voir"}</Button>
                {closeQuiet}
              </div>
            </section>
          )}
          {tab === "regarder" && month && (
            <section className="px-1">
              <h2 className="font-heading text-xl font-bold text-foreground">Ces 30 derniers jours</h2>
              <p className="mt-1 text-base text-foreground">
                <strong>{month.members}</strong> membre{s(month.members)} touché{s(month.members)}, <strong>{month.errors}</strong> erreur{s(month.errors)} chez eux
                {month.peak && month.peak.errors >= 5 ? `, dont ${month.peak.errors} le ${dayMonth(month.peak.day)}` : ""}.
              </p>
            </section>
          )}
        </>
      )}
      <ErrorSheet error={rows.find((e) => e.id === openId) ?? null} history={history} busy={busy} onClose={() => setOpenId(null)}
        onFix={(l) => void fix(l)} onResolve={(l) => void resolve(l)} onWrite={write} onBrief={(e) => void brief(e)} onRemove={(e) => void remove(e)} onChanged={refresh}
        onCancelFix={(e) => void apply([e], { fix_requested_at: null, fix_requested_by: null }, "Demande retirée.")}
        onReopen={(e) => void apply([e], { resolved_at: null, resolved_by: null }, "Dossier rouvert.")} />
      <WriteToMemberDialog target={writing} onClose={() => setWriting(null)} />
    </div>
  );
};

export default AdminErrors;
