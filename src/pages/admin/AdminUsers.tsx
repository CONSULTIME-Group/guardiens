import { saveOrWarn } from "@/lib/checkedWrite";
import { saveAdminNote } from "@/lib/admin/adminNote";
import { adminLabel } from "@/lib/admin/labels";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { useState, useEffect, useCallback, useRef } from "react";
import { fetchAllRows } from "@/lib/admin/fetchAllRows";
import { createSeqGuard } from "@/lib/admin/requestSeq";
import { buildCsv, downloadCsv } from "@/lib/admin/csv";
import { UrlFilterNotice } from "@/components/admin/UrlFilterNotice";
import { supabase } from "@/integrations/supabase/client";
import { reportAdminReadError, UNAVAILABLE_LABEL } from "@/lib/admin/readError";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { toast } from "sonner";
import { format } from "date-fns";
import { ChevronLeft, ChevronRight, Download, MessageSquare, SlidersHorizontal } from "lucide-react";
import { useNavigate, useSearchParams } from "@/lib/router-compat";
import { AccountMeasureDialog, type AccountMeasureTarget } from "@/components/admin/moderation/AccountMeasureDialog";
import type { AccountMeasure } from "@/lib/admin/accountMeasure";
import { NoteUserDialog } from "./_components/users/NoteUserDialog";
import { DeleteUserDialog } from "./_components/users/DeleteUserDialog";
import { SendMessageDialog, type MessageModalState } from "./_components/users/SendMessageDialog";
import { WriteToMemberDialog, type WriteToMemberTarget } from "./_components/users/WriteToMemberDialog";
import { MessageHistoryDialog, type HistoryItem } from "./_components/users/MessageHistoryDialog";
import { LastMessageDialog, type LastMessageState } from "./_components/users/LastMessageDialog";
import { ErrorDetailDialog, type ErrorDetailState } from "./_components/users/ErrorDetailDialog";
import ChangeRoleDialog from "./_components/users/ChangeRoleDialog";
import { MemberActionsMenu, type MemberActionsHandlers, type MemberActionsTarget } from "./_components/users/MemberActionsMenu";
import { MemberCardSheet, fetchMemberCard } from "./_components/users/MemberCardSheet";
import { MEMBER_PARAM } from "@/lib/admin/memberCard";
import { MembersBoard } from "./_components/users/MembersBoard";
import { ErrorState } from "@/components/admin/ui";
import { logAdminAction } from "@/lib/admin/adminJournal";
import { memberMessageDrafts } from "@/lib/admin/memberMessageDrafts";
import { properName } from "@/lib/admin/gestures";
import { gestureLabel, helpLine, memberStage, petsLabel, seenLabel, type MemberAction, type MemberFacts, type MemberStage } from "@/lib/admin/memberJourney";
import { fetchMemberBoard, fetchMemberCities, fetchMemberFacts, MEMBER_BOARD_KEY, memberSearchOr } from "@/lib/admin/memberJourneyData";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { NOT_DELETED_FILTER } from "./_components/dashboard/useDashboardData";
import { useIsMobile } from "@/hooks/use-mobile";
import {
  MEMBER_STATUS_FILTERS,
  DEFAULT_MEMBER_STATUS_FILTER,
  applyMemberStatusFilter,
  adminDeptLabel,
  FRENCH_COUNTRY_CODES,
  ADMIN_EXTRA_DEPT_NAMES,
  type MemberStatusFilter,
} from "@/lib/admin/memberList";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

const roleLabels: Record<string, string> = {
  owner: "Propriétaire",
  sitter: "Gardien",
  both: "Les deux",
};

const verificationLabels: Record<string, { label: string; variant: "default" | "secondary" | "outline" | "destructive" }> = {
  not_submitted: { label: "Non vérifié", variant: "outline" },
  pending: { label: "En attente", variant: "secondary" },
  verified: { label: "Vérifié", variant: "default" },
  rejected: { label: "Refusé", variant: "destructive" },
};

const statusLabels: Record<string, { label: string; variant: "default" | "secondary" | "outline" | "destructive" }> = {
  active: { label: "Actif", variant: "default" },
  suspended: { label: "Suspendu", variant: "destructive" },
  deleted: { label: "Supprimé", variant: "secondary" },
  deletion_pending: { label: "Suppression en cours", variant: "secondary" },
};

import { DEPT_NAMES } from "@/lib/departments";
import { getCountryName } from "@/lib/countries";

const PAGE_SIZE = 50;

/** Lot UTI1 : quatre onglets, « À aider » d'abord. */
type UsersTab = "aider" | "nouveaux" | "actifs" | "tous";
type UsersSort = "seen" | "created";
const SORTS: { value: UsersSort; label: string }[] = [
  { value: "seen", label: "Dernière visite" },
  { value: "created", label: "Inscription récente" },
];
/** Signaux qu'un lien de la vue d'ensemble ouvre en liste. */
const SIGNAL_LISTS: Record<string, string> = { dormant_sitter: "Gardiens à relancer (gardiens endormis)" };
const STAGE_TONE: Record<MemberStage["tone"], string> = {
  good: "bg-primary/10 text-primary", soon: "bg-secondary/15 text-foreground", calm: "bg-muted text-foreground", urgent: "bg-destructive/10 text-destructive",
};
const Stage = ({ user, facts }: { user: any; facts?: MemberFacts }) => {
  // Sans les faits, le statut du compte seul : la liste reste lisible.
  const st = facts ? memberStage(facts) : { chip: statusLabels[user.account_status || "active"]?.label ?? "Actif", tone: "calm" as const, detail: "" };
  return (
    <div className="min-w-0" data-testid="member-stage">
      <span className={`inline-block rounded-xl px-2.5 py-0.5 text-[13px] font-semibold ${STAGE_TONE[st.tone]}`} title={user.account_status === "suspended" && user.suspension_reason ? `Motif : ${user.suspension_reason}` : undefined}>{st.chip}</span>
      {st.detail && <p className="mt-1 text-sm text-muted-foreground">{st.detail}</p>}
    </div>
  );
};

/** Lot ADM15 : liste en échec, dite et relançable. */
const ListUnavailable = ({ onRetry }: { onRetry: () => void }) => (
  <div role="status" className="flex flex-col items-center gap-2 py-8 text-center" data-testid="users-list-unavailable">
    <p className="text-sm text-foreground">Lecture impossible pour le moment.</p>
    <Button variant="outline" size="sm" onClick={onRetry}>Réessayer</Button>
  </div>
);

const AdminUsers = () => {
  const geocodingRef = useRef(false);
  const [geocoding, setGeocoding] = useState(false);
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState("");
  const [searchDebounced, setSearchDebounced] = useState("");
  const [filterRole, setFilterRole] = useState("all");
  const [filterVerification, setFilterVerification] = useState("all");
  const [filterDept, setFilterDept] = useState("all");
  const [filterCountry, setFilterCountry] = useState("all");
  // Lot ADM15 : les comptes supprimés quittent la liste par défaut.
  const [filterStatus, setFilterStatus] = useState<MemberStatusFilter>(DEFAULT_MEMBER_STATUS_FILTER);
  const [listError, setListError] = useState(false);
  const [page, setPage] = useState(0);
  const isMobile = useIsMobile();
  // ?user= ou ?id= : filtre la liste sur ce membre (liens depuis les autres écrans).
  const [urlParams, setUrlParams] = useSearchParams();
  const focusUserId = urlParams.get("user") || urlParams.get("id");
  // Lot VE-5 : ?new=7 montre les inscrits des 7 derniers jours (tuile de la vue d'ensemble).
  const urlNewDays = Math.min(90, Math.max(0, Number(urlParams.get("new")) || 0));
  const signalList = SIGNAL_LISTS[urlParams.get("signal") ?? ""] ? urlParams.get("signal") : null;
  const wanted = urlParams.get("tab");
  const tab: UsersTab = focusUserId || signalList ? "tous"
    : wanted === "nouveaux" || wanted === "actifs" || wanted === "tous" ? wanted
    : urlNewDays > 0 ? "nouveaux" : "aider";
  const newDays = tab === "nouveaux" ? urlNewDays || 7 : 0;
  const [sort, setSort] = useState<UsersSort | null>(null);
  const activeSort: UsersSort = sort ?? (tab === "nouveaux" ? "created" : "seen");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [facts, setFacts] = useState<Map<string, MemberFacts>>(new Map());
  const board = useQuery({
    queryKey: MEMBER_BOARD_KEY,
    staleTime: 60_000,
    retry: 1,
    queryFn: async () => {
      try { return await fetchMemberBoard(); } catch (error) { reportAdminReadError("Membres : à aider", error); throw error; }
    },
  });
  const selectTab = (t: UsersTab) => {
    const next = new URLSearchParams(urlParams);
    ["user", "id", "new", "signal"].forEach((k) => next.delete(k));
    next.set("tab", t);
    setPage(0); setSort(null);
    setUrlParams(next, { replace: true });
  };
  const clearFocus = () => {
    const next = new URLSearchParams(urlParams);
    next.delete("user");
    next.delete("id");
    setUrlParams(next, { replace: true });
  };
  const usersSeq = useRef(createSeqGuard());
  const [countryCodes, setCountryCodes] = useState<string[]>([]);
  const [exporting, setExporting] = useState(false);

  // Modal states
  const [noteModal, setNoteModal] = useState<{ open: boolean; userId: string; currentNote: string }>({
    open: false, userId: "", currentNote: ""
  });
  // Lot J2c : suspension et résiliation motivées (règle, faits, durée, mode).
  const [measureModal, setMeasureModal] = useState<{ target: AccountMeasureTarget | null; measure: AccountMeasure }>({
    target: null, measure: "suspend",
  });
  const [deleteConfirm, setDeleteConfirm] = useState<{ open: boolean; userId: string; userName: string }>({
    open: false, userId: "", userName: ""
  });
  const [deleting, setDeleting] = useState(false);
  const [writeTarget, setWriteTarget] = useState<WriteToMemberTarget | null>(null);
  const [messageModal, setMessageModal] = useState<MessageModalState>({
    open: false, userId: "", userName: "", content: "", step: "edit"
  });
  const [sendingMessage, setSendingMessage] = useState(false);
  const [historyModal, setHistoryModal] = useState<{ open: boolean; loading: boolean; items: HistoryItem[] }>({
    open: false, loading: false, items: [],
  });
  const [errorDetailModal, setErrorDetailModal] = useState<ErrorDetailState>({
    open: false, recipient: "", sentAt: "", error: "", content: "",
  });
  const [lastMessageModal, setLastMessageModal] = useState<LastMessageState>({
    open: false, loading: false, userName: "", userId: "", conversationId: null, content: null, sentAt: null
  });
  const [roleModal, setRoleModal] = useState<{ open: boolean; userId: string | null; userName: string; currentRole: "owner" | "sitter" | "both" | null }>({
    open: false, userId: null, userName: "", currentRole: null,
  });
  const [verifyModal, setVerifyModal] = useState<{ open: boolean; userId: string; userName: string; email: string }>({
    open: false, userId: "", userName: "", email: "",
  });
  const [verifying, setVerifying] = useState(false);
  const [superModal, setSuperModal] = useState<{ open: boolean; userId: string; userName: string; email: string; newValue: boolean }>({
    open: false, userId: "", userName: "", email: "", newValue: false,
  });
  const [togglingSuper, setTogglingSuper] = useState(false);
  const [reactivateModal, setReactivateModal] = useState<{ open: boolean; userId: string; userName: string; email: string }>({
    open: false, userId: "", userName: "", email: "",
  });
  const [reactivating, setReactivating] = useState(false);
  const [resendModal, setResendModal] = useState<{ open: boolean; userId: string; email: string }>({
    open: false, userId: "", email: "",
  });
  const [resending, setResending] = useState(false);
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const openHistory = async () => {
    setHistoryModal({ open: true, loading: true, items: [] });
    // Source de vérité : journal d'audit côté back-office
    const { data: logs, error: logErr } = await supabase
      .from("admin_message_logs")
      .select("id, conversation_id, message_id, content, sent_at, recipient_id, recipient_email, recipient_name, status, error_message")
      .order("sent_at", { ascending: false })
      .limit(200);
    if (logErr) {
      toast.error("Erreur de chargement du journal");
      setHistoryModal({ open: false, loading: false, items: [] });
      return;
    }
    const recipientIds = Array.from(new Set((logs || []).map((l: any) => l.recipient_id)));
    let avatarMap = new Map<string, string | null>();
    if (recipientIds.length > 0) {
      const { data: profs } = await supabase
        .from("profiles")
        .select("id, avatar_url")
        .in("id", recipientIds);
      avatarMap = new Map((profs || []).map((p: any) => [p.id, p.avatar_url]));
    }
    const items = (logs || []).map((l: any) => ({
      id: l.id,
      conversation_id: l.conversation_id,
      content: l.content,
      created_at: l.sent_at,
      recipient_id: l.recipient_id,
      recipient_name: l.recipient_name || l.recipient_email || "Utilisateur",
      recipient_avatar: avatarMap.get(l.recipient_id) || null,
      status: (l.status === "failed" ? "failed" : "success") as "success" | "failed",
      error_message: l.error_message ?? null,
    }));
    setHistoryModal({ open: true, loading: false, items });
  };

  const openLastMessage = async (userId: string, userName: string) => {
    setLastMessageModal({ open: true, loading: true, userName, userId, conversationId: null, content: null, sentAt: null });
    const { data, error } = await supabase
      .from("admin_message_logs")
      .select("conversation_id, content, sent_at")
      .eq("recipient_id", userId)
      .order("sent_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (error) {
      toast.error("Erreur de chargement");
      setLastMessageModal({ open: false, loading: false, userName: "", userId: "", conversationId: null, content: null, sentAt: null });
      return;
    }
    setLastMessageModal({
      open: true,
      loading: false,
      userName,
      userId,
      conversationId: data?.conversation_id ?? null,
      content: data?.content ?? null,
      sentAt: data?.sent_at ?? null,
    });
  };

  /** Filtres de la liste, repris tels quels par l'export. */
  const applyListFilters = (query: any, cities: string[] = [], ids: string[] | null = null) => {
    if (focusUserId) return query.eq("id", focusUserId);
    if (ids) return query.in("id", ids);
    if (tab === "actifs") query = query.gte("last_seen_at", new Date(Date.now() - 30 * 86_400_000).toISOString());
    if (newDays > 0) query = query.gte("created_at", new Date(Date.now() - newDays * 86_400_000).toISOString());
    query = applyMemberStatusFilter(query, filterStatus);
    if (filterRole !== "all") query = query.eq("role", filterRole as any);
    // Lot A10 : un statut vide compte comme « Non vérifié ».
    if (filterVerification === "not_submitted") query = query.or("identity_verification_status.eq.not_submitted,identity_verification_status.is.null");
    else if (filterVerification !== "all") query = query.eq("identity_verification_status", filterVerification);
    if (filterCountry === "FR") query = query.or("country.eq.FR,country.is.null");
    else if (filterCountry === "INTL") query = query.not("country", "is", null).neq("country", "FR");
    else if (filterCountry !== "all") query = query.eq("country", filterCountry);
    if (filterDept !== "all") {
      // Lot PAYS1 : un département se lit sur un code postal de France seulement.
      query = query.in("country", FRENCH_COUNTRY_CODES);
      if (filterDept === "2A") query = query.gte("postal_code", "20000").lte("postal_code", "20199");
      else if (filterDept === "2B") query = query.gte("postal_code", "20200").lte("postal_code", "20999");
      else query = query.like("postal_code", `${filterDept}%`);
    }
    const or = memberSearchOr(searchDebounced, cities);
    return or ? query.or(or) : query;
  };

  /** Ce que la liste et l'export lisent avant leur requête : villes de la recherche, membres d'un signal. */
  const listScope = async (): Promise<{ cities: string[]; ids: string[] | null }> => {
    if (focusUserId) return { cities: [], ids: null };
    if (signalList) {
      const { data, error } = await supabase.from("admin_signals").select("entity_id").eq("signal_type", signalList).is("resolved_at", null).order("detected_at", { ascending: false }).limit(200);
      if (error) throw error;
      return { cities: [], ids: (data ?? []).map((r: any) => r.entity_id).filter(Boolean) };
    }
    return { cities: searchDebounced.length >= 2 ? await fetchMemberCities(searchDebounced) : [], ids: null };
  };

  const fetchUsers = useCallback(async () => {
    const token = usersSeq.current.next();
    if (tab === "aider") { setLoading(false); setUsers([]); setTotal(0); return; }
    setLoading(true);
    let scope: Awaited<ReturnType<typeof listScope>>;
    try { scope = await listScope(); } catch (error) {
      if (!usersSeq.current.isCurrent(token)) return;
      reportAdminReadError("Membres : liste", error);
      setUsers([]); setListError(true); setLoading(false);
      return;
    }
    if (!usersSeq.current.isCurrent(token)) return;
    const from = page * PAGE_SIZE;
    const to = from + PAGE_SIZE - 1;
    let query = supabase
      .from("profiles")
      .select(
        "id, first_name, last_name, role, city, postal_code, country, avatar_url, bio, profile_completion, created_at, updated_at, last_seen_at, cancellation_count, identity_verified, identity_verification_status, account_status, is_founder, skill_categories, available_for_help, custom_skills, completed_sits_count, cancellations_as_proprio, email, identity_document_url, identity_selfie_url",
        { count: "exact" },
      )
      .order(activeSort === "seen" ? "last_seen_at" : "created_at", { ascending: false, nullsFirst: false })
      .order("id", { ascending: true });

    query = applyListFilters(query, scope.cities, scope.ids);

    const { data, error, count } = await query.range(from, to);
    if (!usersSeq.current.isCurrent(token)) return;
    if (error) {
      // Lot ADM15 : une lecture en échec se dit, jamais « Aucun utilisateur ».
      reportAdminReadError("Membres : liste", error);
      setUsers([]);
      setListError(true);
      setLoading(false);
      return;
    }
    setListError(false);
    // Fetch auth emails (source of vérité) + notes/super via chunked queries
    const userIds = (data || []).map((u: any) => u.id);
    let emailMap = new Map<string, string>();
    let modMap = new Map<string, { admin_notes: string | null; is_manual_super: boolean; suspension_reason: string | null }>();
    if (userIds.length > 0) {
      const CHUNK = 150;
      const chunks: string[][] = [];
      for (let i = 0; i < userIds.length; i += CHUNK) chunks.push(userIds.slice(i, i + CHUNK));
      const [emailRes, ...modResAll] = await Promise.all([
        supabase.rpc("get_user_emails_admin", { p_user_ids: userIds }),
        ...chunks.map((ids) =>
          supabase.from("profile_moderation").select("profile_id, admin_notes, is_manual_super, suspension_reason").in("profile_id", ids),
        ),
      ]);
      emailMap = new Map((emailRes.data || []).map((e: any) => [e.id, e.email]));
      const modRows = modResAll.flatMap((r: any) => r.data || []);
      modMap = new Map(modRows.map((m: any) => [m.profile_id, { admin_notes: m.admin_notes, is_manual_super: m.is_manual_super, suspension_reason: m.suspension_reason ?? null }]));
    }
    if (!usersSeq.current.isCurrent(token)) return;
    const enriched = (data || []).map((u: any) => {
      const mod = modMap.get(u.id);
      return {
        ...u,
        email: emailMap.get(u.id) || u.email || "",
        admin_notes: mod?.admin_notes || null,
        is_manual_super: mod?.is_manual_super || false,
        suspension_reason: mod?.suspension_reason || null,
      };
    });
    setUsers(enriched);
    setTotal(count ?? 0);
    setLoading(false);
    try {
      const f = await fetchMemberFacts(userIds);
      if (usersSeq.current.isCurrent(token)) setFacts(f);
    } catch (e) {
      reportAdminReadError("Membres : étapes", e);
      if (usersSeq.current.isCurrent(token)) setFacts(new Map());
    }
  }, [filterRole, filterVerification, filterDept, filterCountry, filterStatus, searchDebounced, page, focusUserId, newDays, tab, activeSort, signalList]);

  // Debounce search 300ms
  useEffect(() => {
    const t = setTimeout(() => {
      const next = search.trim().toLowerCase();
      setSearchDebounced((prev) => {
        if (prev !== next) setPage(0);
        return next;
      });
    }, 300);
    return () => clearTimeout(t);
  }, [search]);


  useEffect(() => { fetchUsers(); }, [fetchUsers]);
  // Après chaque action (liste relue), la fiche ouverte est relue aussi.
  useEffect(() => {
    queryClient.invalidateQueries({ queryKey: ["admin-member-card"] });
    queryClient.invalidateQueries({ queryKey: ["admin-member-journey"] });
  }, [users, queryClient]);
  const refreshBoard = () => {
    void queryClient.invalidateQueries({ queryKey: MEMBER_BOARD_KEY });
    void queryClient.invalidateQueries({ queryKey: ["admin-member-journey"] });
    void queryClient.invalidateQueries({ queryKey: ["admin-member-card"] });
  };

  // Charge une fois : liste des pays présents (hors FR) + total international pour le badge KPI
  useEffect(() => {
    (async () => {
      // Lot ADM15 : comptes supprimés exclus, et une lecture en échec se dit.
      let data: any[];
      try {
        ({ rows: data } = await fetchAllRows<any>((from, to) =>
          supabase
            .from("profiles")
            .select("country")
            .not("country", "is", null)
            .neq("country", "FR")
            .or(NOT_DELETED_FILTER)
            .order("created_at", { ascending: true })
            .order("id", { ascending: true })
            .range(from, to),
        ));
      } catch (error) {
        reportAdminReadError("Membres : pays", error);
        return;
      }
      const codes = Array.from(
        new Set(data.map((r: any) => String(r.country || "").toUpperCase()).filter(Boolean)),
      ).sort((a, b) => getCountryName(a).localeCompare(getCountryName(b), "fr"));
      setCountryCodes(codes);
    })();
  }, []);

  const toHelp = board.data ? board.data.rows.filter((f) => { const l = helpLine(f); return l && !l.waiting; }).length : undefined;
  const sentence = board.data
    ? `${toHelp === 0 ? "Aucune personne" : toHelp === 1 ? "1 personne" : `${toHelp} personnes`} à aider, ${board.data.new_7d} ${board.data.new_7d > 1 ? "inscriptions" : "inscription"} cette semaine, ${board.data.active_30d.toLocaleString("fr-FR")} membres venus depuis 30 jours.`
    : board.isError ? `Comptes : ${UNAVAILABLE_LABEL.toLowerCase()}.` : "Qui aider, et comment.";
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const activeFilters = [filterStatus !== DEFAULT_MEMBER_STATUS_FILTER, filterVerification !== "all", filterDept !== "all", filterCountry !== "all"].filter(Boolean).length;
  const deptNames: Record<string, string> = { ...DEPT_NAMES, ...ADMIN_EXTRA_DEPT_NAMES };
  const availableDepts = Object.keys(deptNames).sort((a, b) => a.localeCompare(b, "fr"));
  const availableCountries = countryCodes;

  const handleExportCsv = async () => {
    setExporting(true);
    try {
      let query = supabase
        .from("profiles")
        .select(
          "id, first_name, last_name, role, city, postal_code, country, created_at, last_seen_at, identity_verification_status, account_status, is_founder",
        )
        .order("created_at", { ascending: false })
        .order("id", { ascending: true });

      try {
        const scope = await listScope();
        query = applyListFilters(query, scope.cities, scope.ids);
      } catch {
        toast.error("Erreur lors de l'export");
        return;
      }

      let data: any[];
      let truncated = false;
      try {
        const res = await fetchAllRows<any>((from, to) => query.range(from, to));
        data = res.rows;
        truncated = res.truncated;
      } catch {
        toast.error("Erreur lors de l'export");
        return;
      }
      const ids = data.map((u: any) => u.id);
      const emailMap = new Map<string, string>();
      const CHUNK = 150;
      for (let i = 0; i < ids.length; i += CHUNK) {
        const chunk = ids.slice(i, i + CHUNK);
        const { data: emails } = await supabase.rpc("get_user_emails_admin", { p_user_ids: chunk });
        (emails || []).forEach((e: any) => emailMap.set(e.id, e.email));
      }

      const headers = ["Nom", "Email", "Rôle", "Ville", "Code postal", "Département", "Pays", "Inscription", "Dernière activité", "Vérification", "Statut", "Fondateur"];
      const rows = data.map((u: any) => {
        const name = `${u.first_name || ""} ${u.last_name || ""}`.trim();
        const country = (u.country || "FR").toUpperCase();
        return [
          name,
          emailMap.get(u.id) || "",
          roleLabels[u.role] || u.role || "",
          u.city || "",
          u.postal_code || "",
          adminDeptLabel(u.postal_code, u.country).replace(/^·$/, ""),
          country === "FR" ? "France" : getCountryName(country),
          u.created_at ? format(new Date(u.created_at), "yyyy-MM-dd") : "",
          u.last_seen_at ? format(new Date(u.last_seen_at), "yyyy-MM-dd HH:mm") : "",
          verificationLabels[u.identity_verification_status || "not_submitted"]?.label || "",
          statusLabels[u.account_status || "active"]?.label || "",
          u.is_founder ? "oui" : "non",
        ];
      });
      downloadCsv(buildCsv(headers, rows), `utilisateurs-${format(new Date(), "yyyy-MM-dd")}.csv`);
      if (truncated) {
        toast.warning(`Export partiel : ${data.length} lignes, plus de 50 000 correspondent. Affinez les filtres pour tout exporter.`);
      } else {
        toast.success(`${data.length} ligne${data.length > 1 ? "s" : ""} exportée${data.length > 1 ? "s" : ""}`);
      }
    } finally {
      setExporting(false);
    }
  };


  // Lot J2c : la mesure, l'email motivé et le journal passent par
  // AccountMeasureDialog (src/lib/admin/accountMeasure.ts).
  const openMeasure = (u: any, measure: AccountMeasure) => setMeasureModal({
    measure,
    target: { userId: u.id, userName: nameOf(u), firstName: u.first_name ?? null },
  });

  const confirmReactivate = async () => {
    const userId = reactivateModal.userId;
    if (!userId) return;
    setReactivating(true);
    const { data: userData } = await supabase.auth.getUser();
    const adminId = userData.user?.id ?? null;

    // Lot J2c : la suspension pose suspended_at et suspended_until ; la
    // réactivation les retire, sans quoi les garde-fous d'envoi et d'écriture
    // traiteraient encore le compte comme suspendu.
    const { error } = await supabase
      .from("profiles")
      .update({ account_status: "active", suspended_at: null, suspended_by: null, suspended_until: null })
      .eq("id", userId);
    if (error) {
      toast.error("Erreur");
      setReactivating(false);
      return;
    }
    // Retire le motif de suspension (mais préserve admin_notes / is_manual_super).
    await saveOrWarn(supabase.from("profile_moderation").upsert({
      profile_id: userId,
      suspension_reason: null,
    }, { onConflict: "profile_id" }), "motif-suspension", "Compte réactivé, ancien motif à retirer.");
    if (adminId) {
      await saveOrWarn(supabase.from("admin_action_logs").insert({
        admin_id: adminId,
        action: "reactivate_account",
        target_type: "profile",
        target_id: userId,
      }), "journal-equipe", "Action faite, journal de l'équipe à compléter.");
    }
    toast.success("Compte réactivé");
    setReactivating(false);
    setReactivateModal({ open: false, userId: "", userName: "", email: "" });
    fetchUsers();
  };

  const confirmForceVerify = async () => {
    const userId = verifyModal.userId;
    if (!userId) return;
    setVerifying(true);
    // Passe par l'edge function : contrôle du rôle admin, journal métier,
    // notification et email au membre, comme dans le parcours normal.
    const { data, error } = await supabase.functions.invoke("admin-manage-identity-verification", {
      body: { action: "approve", userId },
    });
    if (error || (data as any)?.error) {
      toast.error((data as any)?.error ?? "Validation impossible");
      setVerifying(false);
      return;
    }
    toast.success("Identité validée, le membre a été notifié");
    setVerifying(false);
    setVerifyModal({ open: false, userId: "", userName: "", email: "" });
    fetchUsers();
  };

  const confirmToggleSuper = async () => {
    const userId = superModal.userId;
    if (!userId) return;
    setTogglingSuper(true);
    const newValue = superModal.newValue;
    const { data: userData } = await supabase.auth.getUser();
    const adminId = userData.user?.id;
    const { error } = await supabase
      .from("profile_moderation")
      .upsert({ profile_id: userId, is_manual_super: newValue }, { onConflict: "profile_id" });
    if (error) {
      toast.error("Erreur lors de la mise à jour");
      setTogglingSuper(false);
      return;
    }
    if (adminId) {
      await saveOrWarn(supabase.from("admin_action_logs").insert({
        admin_id: adminId,
        action: "toggle_super_gardien",
        target_type: "profile",
        target_id: userId,
        metadata: { new_value: newValue },
      }), "journal-equipe", "Action faite, journal de l'équipe à compléter.");
    }
    toast(newValue ? "Super Gardien activé" : "Override retiré");
    setTogglingSuper(false);
    setSuperModal({ open: false, userId: "", userName: "", email: "", newValue: false });
    fetchUsers();
  };


  // Lot ADM15 : le renvoi passe par une confirmation et laisse une ligne au journal.
  const confirmResendConfirmation = async () => {
    const { userId, email } = resendModal;
    if (!email) {
      toast.error("Aucune adresse e-mail connue pour ce compte");
      return;
    }
    setResending(true);
    const { error } = await supabase.auth.resend({
      type: "signup",
      email,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/confirm`,
      },
    });
    if (error) {
      const msg = /already|confirmed/i.test(error.message)
        ? "Ce compte est déjà confirmé."
        : `Échec de l'envoi : ${error.message}`;
      toast.error(msg);
      setResending(false);
      return;
    }
    const { data: userData } = await supabase.auth.getUser();
    const adminId = userData.user?.id ?? null;
    const { error: logError } = adminId
      ? await supabase.from("admin_action_logs").insert({
          admin_id: adminId,
          action: "resend_signup_confirmation",
          target_type: "profile",
          target_id: userId,
        })
      : { error: new Error("admin inconnu") };
    if (logError) toast.warning(`Email renvoyé à ${email}, journal à compléter.`);
    else toast.success(`Email de confirmation renvoyé à ${email}`);
    setResending(false);
    setResendModal({ open: false, userId: "", email: "" });
    refreshBoard();
  };

  /** Lot UTI1 : le geste conseillé, le même depuis « À aider » et depuis la fiche. */
  const runMemberAction = (f: MemberFacts, a: MemberAction) => {
    const name = f.first_name ? properName(f.first_name) : "";
    switch (a.kind) {
      case "resend": return setResendModal({ open: true, userId: f.id, email: f.email || "" });
      case "open_twin": return f.twin ? openMember(f.twin.id) : undefined;
      case "read_reply": return navigate(`/admin/messages?conversation=${f.replied_conversation}`);
      case "open_listing": return navigate(`/admin/listings?sit=${f.current_sit?.id ?? ""}`);
      case "write_finish":
      case "write_publish": {
        const publish = a.kind === "write_publish";
        const line = helpLine({ ...f, group: publish ? "publish" : "finish" });
        return setWriteTarget({
          userId: f.id,
          userName: name || "ce membre",
          channel: "email",
          drafts: memberMessageDrafts(publish ? "member_publish" : "member_finish", { name, city: f.city ? properName(f.city) : null, petsLabel: petsLabel(f.pets) }),
          context: { lines: [line ? `${line.title}.` : "", f.last_seen_at ? `Dernière visite : ${seenLabel(f.last_seen_at).toLowerCase()}.` : "", f.gesture ? `${gestureLabel(f.gesture)}.` : ""].filter(Boolean) },
          link: publish
            ? { linkLabel: "Écrire mon annonce", linkUrl: "https://guardiens.fr/sits/create" }
            : { linkLabel: "Compléter mon profil", linkUrl: "https://guardiens.fr/profile" },
        });
      }
    }
  };
  const setAside = async (f: MemberFacts) => {
    const { ok } = await logAdminAction({ action: "member_set_aside", targetType: "profile", targetId: f.id });
    if (ok) toast.success("Mis de côté pour 60 jours."); else toast.error("Geste impossible pour le moment.");
    refreshBoard();
  };

  const backInList = async (f: MemberFacts) => {
    const { ok } = await logAdminAction({ action: "member_back_in_list", targetType: "profile", targetId: f.id });
    if (ok) toast.success("De retour dans la liste."); else toast.error("Geste impossible pour le moment.");
    refreshBoard();
  };

  // Écriture unique de la note interne, partagée par le dialogue et le panneau
  // (lot A12), avec sa ligne de journal update_admin_note (lot A13).
  const persistNote = async (userId: string, note: string): Promise<boolean> => {
    const { ok } = await saveAdminNote(userId, note);
    if (!ok) { toast.error("Erreur"); return false; }
    toast.success("Note enregistrée"); fetchUsers();
    return true;
  };

  const handleSaveNote = async () => {
    await persistNote(noteModal.userId, noteModal.currentNote);
    setNoteModal({ open: false, userId: "", currentNote: "" });
  };

  // ── Lot A12 : fiche membre et menu d'actions ──
  const memberId = urlParams.get(MEMBER_PARAM);
  // Lot ADM16 (lot B B2) : un lien ?user= (signalements, signaux, Alma) ouvre
  // aussi la fiche du membre, une fois ; la liste reste filtrée sur lui.
  const openedFromUserRef = useRef<string | null>(null);
  useEffect(() => {
    if (!focusUserId || memberId || openedFromUserRef.current === focusUserId) return;
    openedFromUserRef.current = focusUserId;
    const next = new URLSearchParams(urlParams);
    next.set(MEMBER_PARAM, focusUserId);
    setUrlParams(next, { replace: true });
  }, [focusUserId, memberId, urlParams, setUrlParams]);
  const openMember = (id: string) => {
    const next = new URLSearchParams(urlParams);
    next.set(MEMBER_PARAM, id);
    setUrlParams(next);
  };
  const closeMember = () => {
    const next = new URLSearchParams(urlParams);
    next.delete(MEMBER_PARAM);
    setUrlParams(next);
  };

  const nameOf = (u: any, fallback = "cet utilisateur") =>
    `${u.first_name || ""} ${u.last_name || ""}`.trim() || u.email || fallback;

  const actionTargetOf = (u: any): MemberActionsTarget => ({
    id: u.id,
    name: nameOf(u, "ce membre"),
    account_status: u.account_status,
    identity_verified: u.identity_verified,
    is_manual_super: u.is_manual_super,
    email_confirmed: u.email_confirmed ?? facts.get(u.id)?.email_confirmed,
    has_identity_documents: u.has_identity_documents ?? !!(u.identity_document_url || u.identity_selfie_url),
  });

  const handleGeocode = async (userId: string) => {
    if (geocodingRef.current) return;
    geocodingRef.current = true;
    setGeocoding(true);
    try {
      const { data, error } = await supabase.functions.invoke("geocode-profile", {
        body: { user_id: userId },
      });
      if (error || data?.error) throw new Error(data?.error || "Le calcul a échoué. Réessayez ou vérifiez le déploiement du géocodage.");
      if (data?.ok !== true) {
        toast.error(data?.skipped === "no city"
          ? "La ville du membre est manquante. Complétez sa localisation."
          : "Localisation introuvable. Vérifiez la ville et le pays du membre.");
        return;
      }
      toast.success("Localisation recalculée. Vous pouvez prévisualiser la diffusion de l'annonce.");
      await fetchUsers();
      await queryClient.invalidateQueries({ queryKey: ["admin-member-card", userId] });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Le calcul de la localisation a échoué.");
    } finally {
      geocodingRef.current = false;
      setGeocoding(false);
    }
  };

  /** Chaque entrée ouvre le dialogue existant avec les mêmes valeurs qu'avant. */
  const actionsFor = (u: any): MemberActionsHandlers => ({
    onGeocode: () => { void handleGeocode(u.id); },
    geocoding,
    onWrite: () => setWriteTarget({ userId: u.id, userName: nameOf(u, "ce membre") }),
    onMessage: () => setMessageModal({ open: true, userId: u.id, userName: nameOf(u), content: "", step: "edit" }),
    onLastMessage: () => openLastMessage(u.id, nameOf(u)),
    onResendConfirmation: () => setResendModal({ open: true, userId: u.id, email: u.email || "" }),
    onForceVerify: () => setVerifyModal({ open: true, userId: u.id, userName: `${u.first_name || ""} ${u.last_name || ""}`.trim() || "Utilisateur", email: u.email || "" }),
    onChangeRole: () => setRoleModal({ open: true, userId: u.id, userName: nameOf(u), currentRole: u.role }),
    onToggleSuper: () => setSuperModal({ open: true, userId: u.id, userName: `${u.first_name || ""} ${u.last_name || ""}`.trim() || "Utilisateur", email: u.email || "", newValue: !u.is_manual_super }),
    onNote: () => setNoteModal({ open: true, userId: u.id, currentNote: u.admin_notes || "" }),
    onSuspend: () => openMeasure(u, "suspend"),
    onTerminate: () => openMeasure(u, "terminate"),
    onReactivate: () => setReactivateModal({ open: true, userId: u.id, userName: `${u.first_name || ""} ${u.last_name || ""}`.trim() || "Utilisateur", email: u.email || "" }),
    onDelete: () => setDeleteConfirm({ open: true, userId: u.id, userName: nameOf(u) }),
  });

  const memberCardQuery = useQuery({
    queryKey: ["admin-member-card", memberId],
    enabled: !!memberId,
    queryFn: () => fetchMemberCard(memberId as string),
    retry: false,
  });
  const panelUser = (() => {
    const id = memberCardQuery.data?.identity;
    if (!id) return null;
    return {
      ...id,
      admin_notes: memberCardQuery.data?.moderation.admin_notes ?? null,
    };
  })();
  const panelHandlers: MemberActionsHandlers = panelUser
    ? actionsFor(panelUser)
    : ({} as MemberActionsHandlers);

  const handleDeleteUser = async () => {
    setDeleting(true);
    // Circuit RGPD partagé (lot X2) : trace, accusé, blocage de l'adresse, purge des fichiers.
    const { data, error } = await supabase.functions.invoke("admin-delete-user", {
      body: { userId: deleteConfirm.userId },
    });
    let errorMessage: string | null = data?.error ?? null;
    if (error && !errorMessage) {
      errorMessage = "Erreur lors de la suppression";
      const ctx = (error as { context?: Response }).context;
      if (ctx && typeof ctx.json === "function") {
        try {
          const j = await ctx.json();
          if (j?.error) errorMessage = j.error;
        } catch { /* corps non JSON */ }
      }
    }
    if (errorMessage) {
      toast.error(errorMessage);
    } else {
      const parts = ["Compte effacé et anonymisé"];
      parts.push(data?.acknowledged ? "accusé envoyé" : "accusé à envoyer à la main");
      parts.push(data?.suppressed ? "adresse bloquée" : "adresse à bloquer à la main");
      toast.success(parts.join(", ") + ".");
      fetchUsers();
    }
    setDeleting(false);
    setDeleteConfirm({ open: false, userId: "", userName: "" });
  };

  const handleSendMessage = async () => {
    const content = messageModal.content.trim();
    if (!content) {
      toast.error("Le message ne peut pas être vide");
      return;
    }
    setSendingMessage(true);
    const { data, error } = await supabase.rpc("admin_send_message_to_user", {
      p_target_user_id: messageModal.userId,
      p_content: content,
    });
    setSendingMessage(false);
    if (error) {
      // Journalise l'échec côté back-office (best-effort, ne bloque pas le toast)
      try {
        await supabase.rpc("admin_log_message_failure", {
          p_target_user_id: messageModal.userId,
          p_content: content,
          p_error_message: error.message || "Erreur inconnue",
        });
      } catch { /* noop */ }
      toast.error(error.message || "Erreur lors de l'envoi");
      return;
    }
    toast.success("Message envoyé");
    const convId = data as string;
    setMessageModal({ open: false, userId: "", userName: "", content: "", step: "edit" });
    if (convId) {
      navigate(`/messages?conversation=${convId}`);
    }
  };

  return (
    <div className="space-y-6">
      <div className="space-y-0">
        <AdminPageHeader title="Utilisateurs" description={sentence} />
        <div className="flex flex-wrap items-center justify-end gap-2 -mt-3">
          <Button variant="outline" size="sm" onClick={openHistory}>
            <MessageSquare className="h-4 w-4 mr-2" />
            Historique de mes envois
          </Button>
        </div>
      </div>

      <nav aria-label="Utilisateurs" className="-mx-1 flex gap-x-3.5 overflow-x-auto border-b border-border px-1 sm:gap-x-5 [scrollbar-width:none]" data-testid="users-tabs">
        {([["aider", "À aider", toHelp], ["nouveaux", "Nouveaux", board.data?.new_7d], ["actifs", "Actifs", board.data?.active_30d], ["tous", "Tous", board.data?.members]] as const).map(([key, label, n]) => (
          <button key={key} type="button" aria-current={tab === key ? "page" : undefined} onClick={() => selectTab(key)}
            className={`min-h-11 shrink-0 border-b-[3px] text-[15px] sm:text-base ${tab === key ? "border-primary font-semibold text-primary" : "border-transparent text-foreground"}`}>
            {label}{n === undefined ? "" : ` · ${n.toLocaleString("fr-FR")}`}
          </button>
        ))}
      </nav>

      {tab === "aider" && (board.isLoading
        ? <p role="status" className="py-8 text-center text-muted-foreground">Chargement…</p>
        : board.isError || !board.data ? <ErrorState detail="Personnes à aider" onRetry={() => board.refetch()} />
        : <MembersBoard rows={board.data.rows} onAction={runMemberAction} onOpen={openMember} onSetAside={(f) => void setAside(f)} onBack={(f) => void backInList(f)} />)}

      {tab !== "aider" && (<>
      {signalList && (
        <UrlFilterNotice label={SIGNAL_LISTS[signalList]} notFound={false} notFoundText="" onClear={() => selectTab("tous")} />
      )}
      {newDays > 0 && newDays !== 7 && !focusUserId && (
        <UrlFilterNotice
          label={`Inscrits depuis ${newDays} jours`}
          notFound={false}
          notFoundText=""
          onClear={() => { const next = new URLSearchParams(urlParams); next.delete("new"); setUrlParams(next, { replace: true }); }}
        />
      )}
      {focusUserId && (
        <UrlFilterNotice
          label="Filtré sur un membre"
          notFound={!loading && !listError && users.length === 0}
          notFoundText="Aucun membre ne correspond à cet identifiant."
          onClear={clearFocus}
        />
      )}

      {!focusUserId && !signalList && (<>
      <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-row sm:flex-wrap sm:gap-3">
        <Input
          type="search"
          aria-label="Rechercher un membre"
          placeholder="Nom, email, ville ou code postal"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="col-span-2 min-h-11 sm:max-w-sm"
        />
        <Select value={activeSort} onValueChange={(v) => { setSort(v as UsersSort); setPage(0); }}>
          <SelectTrigger className="min-h-11 w-full sm:w-[190px]" aria-label="Trier par"><SelectValue /></SelectTrigger>
          <SelectContent>{SORTS.map((x) => <SelectItem key={x.value} value={x.value}>{x.label}</SelectItem>)}</SelectContent>
        </Select>
        <Select value={filterRole} onValueChange={(v) => { setFilterRole(v); setPage(0); }}>
          <SelectTrigger className="min-h-11 w-full sm:w-[160px]" aria-label="Rôle"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tous rôles</SelectItem>
            <SelectItem value="owner">Propriétaire</SelectItem>
            <SelectItem value="sitter">Gardien</SelectItem>
            <SelectItem value="both">Les deux</SelectItem>
          </SelectContent>
        </Select>
        <Button variant="outline" className="min-h-11" aria-expanded={filtersOpen} onClick={() => setFiltersOpen((o) => !o)}>
          <SlidersHorizontal className="h-4 w-4 mr-2" /> Filtres{activeFilters ? ` · ${activeFilters}` : ""}
        </Button>
        <Button variant="outline" className="min-h-11" onClick={handleExportCsv} disabled={exporting}>
          <Download className="h-4 w-4 mr-2" />
          {exporting ? "Export…" : "Exporter CSV"}
        </Button>
      </div>
      {filtersOpen && (
      <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-row sm:flex-wrap sm:gap-3" data-testid="users-filters">
        <Select value={filterStatus} onValueChange={(v) => { setFilterStatus(v as MemberStatusFilter); setPage(0); }}>
          <SelectTrigger className="w-full sm:w-[190px]" aria-label="Statut du compte"><SelectValue /></SelectTrigger>
          <SelectContent>
            {MEMBER_STATUS_FILTERS.map((f) => (
              <SelectItem key={f.value} value={f.value}>{f.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={filterVerification} onValueChange={(v) => { setFilterVerification(v); setPage(0); }}>
          <SelectTrigger className="w-full sm:w-[180px]" aria-label="Vérification"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Toutes vérifications</SelectItem>
            <SelectItem value="not_submitted">Non vérifié</SelectItem>
            <SelectItem value="pending">En attente</SelectItem>
            <SelectItem value="verified">Vérifié</SelectItem>
            <SelectItem value="rejected">Refusé</SelectItem>
          </SelectContent>
        </Select>
        <Select value={filterDept} onValueChange={(v) => { setFilterDept(v); setPage(0); }}>
          <SelectTrigger className="w-full sm:w-[200px]" aria-label="Département"><SelectValue /></SelectTrigger>
          <SelectContent className="max-h-60">
            <SelectItem value="all">Tous départements</SelectItem>
            {availableDepts.map((code) => (
              <SelectItem key={code} value={code}>
                {code} {deptNames[code] || ""}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={filterCountry} onValueChange={(v) => { setFilterCountry(v); setPage(0); }}>
          <SelectTrigger className="w-full sm:w-[200px]" aria-label="Pays"><SelectValue /></SelectTrigger>
          <SelectContent className="max-h-60">
            <SelectItem value="all">Tous pays</SelectItem>
            <SelectItem value="FR">France uniquement</SelectItem>
            <SelectItem value="INTL">Hors France</SelectItem>
            {availableCountries.length > 0 && (
              <>
                <div className="px-2 py-1 text-xs text-muted-foreground border-t mt-1 pt-2">Pays présents</div>
                {availableCountries.map((code) => (
                  <SelectItem key={code} value={code}>
                    {getCountryName(code)}
                  </SelectItem>
                ))}
              </>
            )}
          </SelectContent>
        </Select>
      </div>
      )}
      </>)}
      {!loading && !listError && !focusUserId && (
        <p className="text-sm text-muted-foreground" role="status" data-testid="users-count">
          {total.toLocaleString("fr-FR")} {total > 1 ? "membres" : "membre"}{searchDebounced ? ` pour « ${search.trim()} »` : ""}, {activeSort === "seen" ? "du plus récemment venu au plus ancien" : "les inscriptions les plus récentes en premier"}
        </p>
      )}

      {isMobile ? (
        // Lot ADM15 : sur téléphone, une carte par membre, Actions à portée de pouce.
        <div className="rounded-lg border bg-card divide-y" data-testid="users-cards">
          {loading ? (
            <p className="p-4 text-center text-sm text-muted-foreground">Chargement…</p>
          ) : listError ? (
            <ListUnavailable onRetry={fetchUsers} />
          ) : users.length === 0 ? (
            <p className="p-4 text-center text-sm text-muted-foreground">Liste vide pour ces filtres.</p>
          ) : (
            users.map((user) => {
              return (
                <div key={user.id} className="flex items-center gap-3 p-3">
                  <button
                    type="button"
                    onClick={() => openMember(user.id)}
                    aria-label={`Ouvrir la fiche de ${nameOf(user)}`}
                    className="flex min-w-0 flex-1 items-center gap-3 rounded-md text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <Avatar className="h-9 w-9 shrink-0">
                      <AvatarImage src={user.avatar_url || undefined} />
                      <AvatarFallback className="text-xs">
                        {(user.first_name?.[0] || "").toUpperCase()}
                        {(user.last_name?.[0] || "").toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{nameOf(user, "Membre")}</p>
                      <p className="truncate text-xs text-muted-foreground">
                        {[user.city ? properName(user.city) : null, roleLabels[user.role] || adminLabel(user.role), user.last_seen_at ? `visite ${seenLabel(user.last_seen_at).toLowerCase()}` : "première visite à venir"].filter(Boolean).join(" · ")}
                      </p>
                      <div className="mt-1.5"><Stage user={user} facts={facts.get(user.id)} /></div>
                    </div>
                  </button>
                  <MemberActionsMenu target={actionTargetOf(user)} handlers={actionsFor(user)} large />
                </div>
              );
            })
          )}
        </div>
      ) : (
      <div className="rounded-lg border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[30%]">Membre</TableHead>
              <TableHead>Lieu</TableHead>
              <TableHead>Où il en est</TableHead>
              <TableHead>Dernière visite</TableHead>
              <TableHead className="text-right"><span className="sr-only">Gestes</span></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                  Chargement…
                </TableCell>
              </TableRow>
            ) : listError ? (
              <TableRow>
                <TableCell colSpan={5}>
                  <ListUnavailable onRetry={fetchUsers} />
                </TableCell>
              </TableRow>
            ) : users.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                  Liste vide pour ces filtres.
                </TableCell>
              </TableRow>
            ) : (
              users.map((user) => {

                const country = (user.country || "FR").toUpperCase();
                const dept = adminDeptLabel(user.postal_code, user.country);
                return (
                  <TableRow key={user.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar className="h-10 w-10">
                          <AvatarImage src={user.avatar_url || undefined} />
                          <AvatarFallback className="text-xs">
                            {(user.first_name?.[0] || "").toUpperCase()}
                            {(user.last_name?.[0] || "").toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5 font-semibold text-foreground">
                            <span>{`${user.first_name || ""} ${user.last_name || ""}`.trim() || "Membre"}</span>
                            {user.is_founder && <Badge variant="secondary" className="text-[10px] px-1.5 py-0">Fondateur</Badge>}
                            {user.identity_verified && <Badge variant="outline" className="text-[10px] px-1.5 py-0">Identité vérifiée</Badge>}
                          </div>
                          <div className="break-all text-sm text-muted-foreground">{user.email}</div>
                          <div className="text-sm text-muted-foreground">{roleLabels[user.role] || adminLabel(user.role)}</div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-sm">
                      <p className="text-foreground">{[user.city ? properName(user.city) : null, user.postal_code].filter(Boolean).join(", ") || "Commune à renseigner"}</p>
                      <p className="text-muted-foreground">{country === "FR" ? (dept === "·" ? "" : dept) : getCountryName(country)}</p>
                    </TableCell>
                    <TableCell><Stage user={user} facts={facts.get(user.id)} /></TableCell>
                    <TableCell className="text-sm text-muted-foreground">{seenLabel(user.last_seen_at)}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Button variant="outline" size="sm" className="rounded-full" aria-label={`Ouvrir la fiche de ${nameOf(user)}`} onClick={() => openMember(user.id)}>Ouvrir</Button>
                        <MemberActionsMenu target={actionTargetOf(user)} handlers={actionsFor(user)} />
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            {total} utilisateur{total > 1 ? "s" : ""} · page {page + 1}/{totalPages}
          </p>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" disabled={page === 0} onClick={() => setPage(p => p - 1)}>
              <ChevronLeft className="h-4 w-4 mr-1" /> Précédent
            </Button>
            <Button variant="outline" size="sm" disabled={page >= totalPages - 1} onClick={() => setPage(p => p + 1)}>
              Suivant <ChevronRight className="h-4 w-4 ml-1" />
            </Button>
          </div>
        </div>
      )}

      </>)}

      <MemberCardSheet userId={memberId} onClose={closeMember} handlers={panelHandlers} onSaveNote={persistNote} onAction={runMemberAction} onOpenMember={openMember} />

      <AlertDialog open={resendModal.open} onOpenChange={(open) => { if (!open && !resending) setResendModal({ open: false, userId: "", email: "" }); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Renvoyer l'email de confirmation ?</AlertDialogTitle>
            <AlertDialogDescription>
              Un nouvel email de confirmation part vers {resendModal.email || "l'adresse du membre"}. Le renvoi est noté au journal d'audit.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={resending}>Garder</AlertDialogCancel>
            <AlertDialogAction
              disabled={resending}
              onClick={(e) => { e.preventDefault(); void confirmResendConfirmation(); }}
            >
              {resending ? "Envoi…" : "Renvoyer"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AccountMeasureDialog
        target={measureModal.target}
        measure={measureModal.measure}
        origin="initiative"
        automated="none"
        onClose={() => setMeasureModal((s) => ({ ...s, target: null }))}
        onDone={(result) => {
          if (result.applied) {
            fetchUsers();
            if (memberId) void queryClient.invalidateQueries({ queryKey: ["admin-member-card", memberId] });
          }
        }}
      />

      <NoteUserDialog
        open={noteModal.open}
        note={noteModal.currentNote}
        onNoteChange={(currentNote) => setNoteModal((s) => ({ ...s, currentNote }))}
        onClose={() => setNoteModal({ open: false, userId: "", currentNote: "" })}
        onSave={handleSaveNote}
      />

      <DeleteUserDialog
        open={deleteConfirm.open}
        userName={deleteConfirm.userName}
        deleting={deleting}
        onClose={() => setDeleteConfirm({ open: false, userId: "", userName: "" })}
        onConfirm={handleDeleteUser}
      />

      <WriteToMemberDialog target={writeTarget} onClose={() => setWriteTarget(null)} onSent={refreshBoard} />

      <SendMessageDialog
        state={messageModal}
        sending={sendingMessage}
        onChange={setMessageModal}
        onClose={() => setMessageModal({ open: false, userId: "", userName: "", content: "", step: "edit" })}
        onSend={handleSendMessage}
      />

      <MessageHistoryDialog
        open={historyModal.open}
        loading={historyModal.loading}
        items={historyModal.items}
        onClose={() => setHistoryModal({ open: false, loading: false, items: [] })}
        onOpenConversation={(convId) => {
          setHistoryModal({ open: false, loading: false, items: [] });
          navigate(`/messages?conversation=${convId}`);
        }}
        onShowError={(it) => setErrorDetailModal({
          open: true,
          recipient: it.recipient_name,
          sentAt: it.created_at,
          error: it.error_message || "Erreur non détaillée",
          content: it.content || "",
        })}
      />

      <LastMessageDialog
        state={lastMessageModal}
        onClose={() => setLastMessageModal({ open: false, loading: false, userName: "", userId: "", conversationId: null, content: null, sentAt: null })}
        onOpenConversation={(convId) => {
          setLastMessageModal({ open: false, loading: false, userName: "", userId: "", conversationId: null, content: null, sentAt: null });
          navigate(`/messages?conversation=${convId}`);
        }}
      />

      <ErrorDetailDialog
        state={errorDetailModal}
        onClose={() => setErrorDetailModal({ open: false, recipient: "", sentAt: "", error: "", content: "" })}
      />

      <ChangeRoleDialog
        open={roleModal.open}
        onOpenChange={(open) => setRoleModal((s) => ({ ...s, open }))}
        userId={roleModal.userId}
        userName={roleModal.userName}
        currentRole={roleModal.currentRole}
        onSuccess={fetchUsers}
      />

      <AlertDialog
        open={verifyModal.open}
        onOpenChange={(v) => { if (!v && !verifying) setVerifyModal({ open: false, userId: "", userName: "", email: "" }); }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Forcer la vérification d'identité ?</AlertDialogTitle>
            <AlertDialogDescription asChild>
              <div className="space-y-2 text-sm">
                <p>
                  Utilisateur : <strong>{verifyModal.userName}</strong>
                  {verifyModal.email ? <> ({verifyModal.email})</> : null}
                </p>
                <p className="text-muted-foreground">
                  Cette action contourne le process de vérification manuelle et marque
                  l'identité comme vérifiée. Elle sera tracée dans le journal d'audit.
                </p>
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={verifying}>Annuler</AlertDialogCancel>
            <AlertDialogAction
              disabled={verifying}
              onClick={(e) => { e.preventDefault(); confirmForceVerify(); }}
            >
              {verifying ? "Validation…" : "Confirmer"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog
        open={superModal.open}
        onOpenChange={(v) => { if (!v && !togglingSuper) setSuperModal({ open: false, userId: "", userName: "", email: "", newValue: false }); }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {superModal.newValue ? "Promouvoir Super Gardien ?" : "Retirer le statut Super Gardien ?"}
            </AlertDialogTitle>
            <AlertDialogDescription asChild>
              <div className="space-y-2 text-sm">
                <p>
                  Utilisateur : <strong>{superModal.userName}</strong>
                  {superModal.email ? <> ({superModal.email})</> : null}
                </p>
                <p className="text-muted-foreground">
                  Le statut Super Gardien force manuellement la réputation, indépendamment
                  des critères automatiques. Cette action sera tracée dans le journal d'audit.
                </p>
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={togglingSuper}>Annuler</AlertDialogCancel>
            <AlertDialogAction
              disabled={togglingSuper}
              onClick={(e) => { e.preventDefault(); confirmToggleSuper(); }}
            >
              {togglingSuper ? "Mise à jour…" : "Confirmer"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog
        open={reactivateModal.open}
        onOpenChange={(v) => { if (!v && !reactivating) setReactivateModal({ open: false, userId: "", userName: "", email: "" }); }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Réactiver le compte ?</AlertDialogTitle>
            <AlertDialogDescription asChild>
              <div className="space-y-2 text-sm">
                <p>
                  Utilisateur : <strong>{reactivateModal.userName}</strong>
                  {reactivateModal.email ? <> ({reactivateModal.email})</> : null}
                </p>
                <p className="text-muted-foreground">
                  Le compte redevient actif et le motif de suspension est effacé. La note
                  interne est conservée. Cette action sera tracée dans le journal d'audit.
                </p>
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={reactivating}>Annuler</AlertDialogCancel>
            <AlertDialogAction
              disabled={reactivating}
              onClick={(e) => { e.preventDefault(); confirmReactivate(); }}
            >
              {reactivating ? "Réactivation…" : "Confirmer"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default AdminUsers;
