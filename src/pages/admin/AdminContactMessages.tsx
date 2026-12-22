/**
 * Lot MC1 (audit du 22/12/2026) : Messages contact. « Répondu » veut dire
 * qu'une réponse est partie ; le démarchage se range à part, sans pastille.
 */
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useSearchParams } from "@/lib/router-compat";
import { supabase } from "@/integrations/supabase/client";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { EmptyState, ErrorState, LoadingState } from "@/components/admin/ui";
import { Input } from "@/components/ui/input";
import { logAdminAction } from "@/lib/admin/adminJournal";
import { reportAdminReadError } from "@/lib/admin/readError";
import { whenLabel } from "@/lib/admin/memberJourney";
import { CONTACT_TABS, contactState, inTab, matchesSearch, normalizeContactBoard, type ContactRow, type ContactTab } from "@/lib/admin/contactBoard";
import { ContactRows, type ContactStatus } from "./_components/contact/ContactRows";
import { ContactReplySheet } from "./_components/contact/ContactReplySheet";

const KEY = ["admin-contact-board"];
const DONE: Record<ContactStatus, string> = {
  new: "De retour dans « À répondre ».", closed: "Classé dans « Répondus », comme déjà réglé.", spam: "Classé en démarchage. Les prochains du même expéditeur iront au même endroit.",
};
const EMPTY: Record<ContactTab, string> = {
  repondre: "Tout le monde a sa réponse.", repondus: "Vos réponses se rangent ici.", demarchage: "Le démarchage se range ici.", tous: "Les messages reçus se rangent ici.",
};

const AdminContactMessages = () => {
  const qc = useQueryClient();
  const [params, setParams] = useSearchParams();
  const asked = params.get("tab") as ContactTab | null;
  const tab: ContactTab = CONTACT_TABS.some((t) => t.key === asked) ? asked! : "repondre";
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState<ContactRow | null>(null);

  const board = useQuery({
    queryKey: KEY,
    queryFn: async () => {
      const { data, error } = await (supabase.rpc as any)("admin_contact_board");
      if (error) { reportAdminReadError("admin-contact", error); throw error; }
      return normalizeContactBoard(data);
    },
  });
  const rows = board.data ?? [];
  const refresh = () => {
    void qc.invalidateQueries({ queryKey: KEY });
    window.dispatchEvent(new Event("admin-badges-refresh"));
  };

  const setStatus = async (r: ContactRow, status: ContactStatus) => {
    const { error } = await supabase.from("contact_messages")
      .update({ status, resolved_at: status === "new" ? null : new Date().toISOString() }).eq("id", r.id);
    if (error) { toast.error("Geste impossible pour le moment."); return; }
    const { ok } = await logAdminAction({ action: `contact_message_${status}`, targetType: "contact_message", targetId: r.id });
    if (ok) toast.success(DONE[status]); else toast.warning(`${DONE[status]} Journal à compléter.`);
    refresh();
  };

  const waiting = rows.filter((r) => contactState(r) === "waiting").sort((a, b) => a.created_at.localeCompare(b.created_at));
  const sentence = !board.data ? "Chaque message reçu, et la réponse à lui donner."
    : waiting.length === 0 ? "Aucun nouveau message en attente."
    : waiting.length === 1 ? `1 personne attend votre réponse, message reçu ${whenLabel(waiting[0].created_at)}.`
    : `${waiting.length} personnes attendent votre réponse, la première depuis un message reçu ${whenLabel(waiting[0].created_at)}.`;

  const shown = rows.filter((r) => inTab(r, tab) && matchesSearch(r, search));
  const actions = { onOpen: setOpen, onStatus: (r: ContactRow, s: ContactStatus) => void setStatus(r, s) };
  const groups = tab === "repondre"
    ? [
        { key: "waiting", title: "Une réponse est attendue", hint: "Le plus ancien en premier.", rows: waiting.filter((r) => matchesSearch(r, search)) },
        { key: "unproven", title: "Classés « Répondu », sans réponse reçue", hint: "Aucun email parti d'ici, ou un email jamais arrivé. Une réponse, ou « Déjà réglé », et la ligne s'en va.", rows: shown.filter((r) => contactState(r) === "unproven") },
      ]
    : [{ key: tab, title: CONTACT_TABS.find((t) => t.key === tab)!.label, hint: tab === "demarchage" ? "Un message du même expéditeur, ou au même texte, arrive ici tout seul." : undefined, rows: shown }];

  return (
    <div className="space-y-5">
      <AdminPageHeader title="Messages contact" description={sentence} actions={
        <label className="flex w-full flex-col gap-1 text-sm text-muted-foreground sm:w-72">
          Rechercher un nom, un email ou un mot
          <Input type="search" value={search} onChange={(e) => setSearch(e.target.value)} className="h-11 rounded-full text-base" />
        </label>
      } />
      <nav aria-label="Messages contact" className="-mx-1 flex gap-x-3.5 overflow-x-auto border-b border-border px-1 sm:gap-x-5 [scrollbar-width:none]">
        {CONTACT_TABS.map((t) => (
          <button key={t.key} type="button" aria-current={tab === t.key ? "page" : undefined} onClick={() => setParams(t.key === "repondre" ? {} : { tab: t.key }, { replace: true })}
            className={`min-h-11 shrink-0 border-b-[3px] text-[15px] sm:text-base ${tab === t.key ? "border-primary font-semibold text-primary" : "border-transparent text-foreground"}`}>
            {t.label}{board.data ? ` · ${rows.filter((r) => inTab(r, t.key)).length}` : ""}
          </button>
        ))}
      </nav>
      {board.isLoading ? <LoadingState /> : board.isError ? <ErrorState onRetry={() => void board.refetch()} />
        : shown.length === 0 ? <EmptyState>{search ? "Aucun message pour cette recherche." : EMPTY[tab]}</EmptyState>
        : groups.filter((g) => g.rows.length > 0).map((g) => <ContactRows key={g.key} title={g.title} hint={g.hint} rows={g.rows} first={tab === "repondre" ? 5 : 20} {...actions} />)}
      <ContactReplySheet row={open} onClose={() => setOpen(null)} onStatus={setStatus} onChanged={refresh} />
    </div>
  );
};

export default AdminContactMessages;
