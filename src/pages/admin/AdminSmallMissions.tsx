/**
 * Page Entraide de l'administration (lot ENT8, 22/12/2026) : « En cours » range
 * les besoins vivants en trois groupes (missionBoard.ts), « Terminés » dit ce
 * qu'ils sont devenus, « Projets » garde les projets participatifs à part.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { format } from "date-fns";
import { AlertTriangle, Archive, CheckCircle2, Download, Eye, MoreHorizontal, PenLine, RotateCcw, Search, Send, Share2, Trash2, UserRound } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useIsMobile } from "@/hooks/use-mobile";
import { isNewMission, readNewsVisitSince } from "@/hooks/useAdminNews";
import { refreshAdminBadges } from "@/hooks/useAdminBadges";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { UrlFilterNotice } from "@/components/admin/UrlFilterNotice";
import ProximityCampaignCard from "@/components/admin/mass-email/ProximityCampaignCard";
import { ErrorState } from "@/components/admin/ui";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { logAdminAction as logAdminJournal } from "@/lib/admin/adminJournal";
import { buildCsv, downloadCsv, TRUNCATED_NOTICE } from "@/lib/admin/csv";
import { fetchAllRows } from "@/lib/admin/fetchAllRows";
import { properName } from "@/lib/admin/gestures";
import { shortDay } from "@/lib/admin/listingBoard";
import { missionSituation } from "@/lib/admin/listingSituation";
import { memberMessageDrafts, type MemberDraftTopic } from "@/lib/admin/memberMessageDrafts";
import { compareMissionLines, isEndedOffer, isLiveMission, missionDates, missionPeriod, missionLine, readMissionFollow, type MissionFollow } from "@/lib/admin/missionBoard";
import { proximityBlockReason } from "@/lib/admin/missionDiffusion";
import { missionKind } from "@/lib/admin/missionKind";
import { reportAdminReadError } from "@/lib/admin/readError";
import { createSeqGuard } from "@/lib/admin/requestSeq";
import { outingLine } from "@/lib/admin/outingBoard";
import { useAdminOutings } from "@/hooks/useAdminOutings";
import { missionCategoryLabel } from "@/lib/missionCategories";
import { useNavigate, useSearchParams } from "@/lib/router-compat";
import { EntraideBoard, type MissionRow } from "./_components/entraide/EntraideBoard";
import { FiguresTab } from "./_components/entraide/FiguresTab";
import { OutingsTab } from "./_components/entraide/OutingsTab";
import { WalksTab } from "./_components/entraide/WalksTab";
import { toReview, useAdminWalks } from "@/lib/admin/walksAdmin";
import { MakeKnownDialog, type MakeKnownTarget } from "./_components/entraide/MakeKnownDialog";
import { WriteToMemberDialog, type WriteToMemberTarget } from "./_components/users/WriteToMemberDialog";

type Tab = "encours" | "sorties" | "balades" | "termines" | "projets" | "chiffres";
/** `!isEndedOffer`, écrit pour un filtre de lecture. */
const NOT_ENDED_OFFER = () => `mission_type.neq.offre,end_date.is.null,end_date.gte.${format(new Date(), "yyyy-MM-dd")}`;
const PAGE_SIZE = 25;
/** Sous ce nombre de projets publiés, des médianes et des taux ne disent rien. */
const PROJET_KPI_MIN = 5;
// Mention d'argent : symbole ou mot entier, pour limiter les faux positifs.
const moneyPattern = /(\d+\s*€|€\s*\d+|\beuros?\b|\brémunér|\brémuner|\bremuner|\bsalaire\b|\btarif\b|\bpayer\b|\bpaiement\b|\bcash\b|\bespèces?\b)/i;
const mentionsMoney = (m: any) => moneyPattern.test(m.description || "") || moneyPattern.test(m.exchange_offer || "");

/** Indicateurs des projets participatifs, calculés par `admin_projet_kpis`. */
type ProjetKpis = { published: number; open: number; median_responses: number | null; median_days_first_response: number | null; closed_count: number; closed_filled: number; cross_members: number };

/** Lot ADM18 (lot E H1) : journal commun, résultat contrôlé. */
async function logAdminAction(action: string, targetId: string): Promise<boolean> {
  const { ok } = await logAdminJournal({ action, targetType: "small_mission", targetId });
  return ok;
}

/** Première lettre en capitale, ponctuation finale retirée : le titre reste celui du membre. */
const tidyTitle = (t: string | null | undefined) => {
  const v = (t ?? "").trim().replace(/\s+/g, " ");
  return v ? v[0].toUpperCase() + v.slice(1) : "Sans titre";
};
const authorOf = (m: any) => properName(m.poster?.first_name || "");
const cityOf = (m: any) => properName(m.city || "");
const publicPath = (m: any) => `${m.category === "projet" ? "/projets" : "/petites-missions"}/${m.slug || m.id}`;

const AdminSmallMissions = () => {
  const navigate = useNavigate();
  const isMobile = useIsMobile();
  const [searchParams, setSearchParams] = useSearchParams();
  const urlTab = searchParams.get("tab");
  const tab: Tab = urlTab === "projets" || urlTab === "termines" || urlTab === "sorties" || urlTab === "balades" || urlTab === "chiffres" ? urlTab : "encours";
  const projets = tab === "projets";
  const sorties = tab === "sorties";
  const balades = tab === "balades";
  const chiffres = tab === "chiffres";
  /** Sorties, balades et chiffres ont leur propre lecture : la liste des besoins se tait. */
  const apart = sorties || balades || chiffres;
  const { data: outings } = useAdminOutings();
  const { data: walks } = useAdminWalks();
  const walksToReview = walks?.queue ? toReview(walks.queue).length : undefined;
  // Lot ADM16 (lot A E5) : ?mission= mène au besoin, quel que soit son état.
  const focusMissionId = searchParams.get("mission");
  const focusOutingId = searchParams.get("sortie");

  const [missions, setMissions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [missionsTruncated, setMissionsTruncated] = useState(false);
  const [follow, setFollow] = useState<Map<string, MissionFollow> | null>(null);
  const [followError, setFollowError] = useState(false);
  const [followNonce, setFollowNonce] = useState(0);
  const [otherCount, setOtherCount] = useState<{ live: number; total: number } | null>(null);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);

  const [writeTarget, setWriteTarget] = useState<WriteToMemberTarget | null>(null);
  /** Geste à inscrire quand le message ouvert est parti. */
  const [writeGesture, setWriteGesture] = useState<{ id: string; kind: "author_written" | "helpers_notified"; ids: string[] } | null>(null);
  const [responderPick, setResponderPick] = useState<{ mission: any; people: { id: string; name: string }[] } | null>(null);
  const [makeKnown, setMakeKnown] = useState<MakeKnownTarget | null>(null);
  const [projetMail, setProjetMail] = useState<any | null>(null);
  const [confirm, setConfirm] = useState<{ kind: "close" | "hide" | "restore" | "delete"; mission: any } | null>(null);
  const [confirmBusy, setConfirmBusy] = useState(false);

  const [projetKpis, setProjetKpis] = useState<ProjetKpis | null>(null);
  const [projetKpisError, setProjetKpisError] = useState(false);
  const [projetNonce, setProjetNonce] = useState(0);
  // Diffusion différée : le premier projet d'un porteur attend douze heures.
  const [releasingId, setReleasingId] = useState<string | null>(null);

  // Lot ADM19 : « Nouveau » depuis la visite précédente, lue avant que l'ouverture ne pose le repère.
  const { user: adminUser } = useAuth();
  const [newSince] = useState<string | null>(() => (adminUser?.id ? readNewsVisitSince("entraide", adminUser.id) : null));

  const missionsSeq = useRef(createSeqGuard());
  const fetchMissions = useCallback(async () => {
    const token = missionsSeq.current.next();
    setLoading(true);
    try {
      const { rows, truncated } = await fetchAllRows<any>((from, to) => {
        const q = supabase
          .from("small_missions")
          .select("*, poster:profiles!small_missions_user_id_fkey(first_name, last_name, avatar_url, last_seen_at)");
        return (projets ? q.eq("category", "projet" as any) : q.neq("category", "projet" as any))
          .order("created_at", { ascending: false }).order("id", { ascending: true }).range(from, to);
      });
      if (!missionsSeq.current.isCurrent(token)) return;
      setLoadError(null);
      setMissions(rows);
      setMissionsTruncated(truncated);
    } catch (e: any) {
      if (!missionsSeq.current.isCurrent(token)) return;
      // Jamais la liste précédente présentée comme le résultat actuel.
      setMissions([]);
      setLoadError(e?.message || "lecture refusée");
    }
    setLoading(false);
  }, [projets]);
  useEffect(() => { void fetchMissions(); }, [fetchMissions]);
  useEffect(() => { setPage(0); }, [tab, search]);

  // Suivi : réponses en attente, personne retenue, dernier geste et date de retour.
  useEffect(() => {
    if (!missions.length) { setFollow(new Map()); setFollowError(false); return; }
    let cancelled = false;
    setFollowError(false);
    void supabase.rpc("admin_missions_follow" as any, { p_mission_ids: missions.map((m) => m.id) }).then(({ data, error }) => {
      if (cancelled) return;
      if (error || !Array.isArray(data)) {
        reportAdminReadError("Entraide : suivi des besoins", error ?? new Error("réponse vide"));
        setFollow(null);
        setFollowError(true);
        return;
      }
      setFollow(new Map((data as any[]).map((r) => [r.mission_id as string, readMissionFollow(r)])));
    });
    return () => { cancelled = true; };
  }, [missions, followNonce]);

  // Nombres des onglets de l'autre famille (entraide ou projets), lus sans charger les lignes.
  useEffect(() => {
    let cancelled = false;
    const count = (live: boolean) => {
      let q = supabase.from("small_missions").select("id", { count: "exact", head: true });
      q = projets ? q.neq("category", "projet" as any) : q.eq("category", "projet" as any);
      // Même règle que `live` plus bas : une offre finie compte avec les terminés.
      return live ? q.in("status", ["open", "in_progress"] as any).or(NOT_ENDED_OFFER()) : q;
    };
    void Promise.all([count(true), count(false)]).then(([live, total]) => {
      if (!cancelled && !live.error && !total.error) setOtherCount({ live: live.count ?? 0, total: total.count ?? 0 });
    }).catch(() => { /* un onglet sans nombre reste utilisable */ });
    return () => { cancelled = true; };
  }, [projets]);

  // Indicateurs des projets, calculés en base : l'administration ne lit pas `applications` en direct.
  useEffect(() => {
    if (!projets) return;
    let cancelled = false;
    setProjetKpisError(false);
    setProjetKpis(null);
    void (supabase as any).rpc("admin_projet_kpis").then(({ data, error }: any) => {
      if (cancelled) return;
      if (error) { reportAdminReadError("Projets : indicateurs", error); setProjetKpisError(true); return; }
      setProjetKpis(data as ProjetKpis);
    });
    return () => { cancelled = true; };
  }, [projets, projetNonce]);

  // Téléphone : l'onglet ouvert reste visible dans la rangée qui défile.
  const tabsRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const row = tabsRef.current;
    const on = row?.querySelector<HTMLElement>('[aria-selected="true"]');
    if (row && on) row.scrollLeft = Math.max(0, on.offsetLeft - row.offsetLeft - (row.clientWidth - on.offsetWidth) / 2);
  }, [tab]);

  const switchTab = (next: Tab) => {
    const params = new URLSearchParams(searchParams);
    params.delete("mission");
    params.delete("sortie");
    if (next === "encours") params.delete("tab"); else params.set("tab", next);
    setSearchParams(params, { replace: true });
  };
  const clearFocusMission = () => {
    const next = new URLSearchParams(searchParams);
    next.delete("mission");
    setSearchParams(next, { replace: true });
  };

  // Une offre dont la période est finie se clôt dans la nuit : elle est déjà rangée avec les terminés.
  const live = useMemo(() => missions.filter((m) => isLiveMission(m) && !isEndedOffer(m)), [missions]);
  const ended = useMemo(() => missions.filter((m) => !live.includes(m)), [missions, live]);
  const matches = useCallback((m: any) => {
    if (focusMissionId) return m.id === focusMissionId;
    const s = search.trim().toLowerCase();
    return !s || [m.title, m.city, m.poster?.first_name].some((v) => v?.toLowerCase().includes(s));
  }, [focusMissionId, search]);

  const focusLive = !!focusMissionId && live.some((m) => m.id === focusMissionId);
  const showBoard = !projets && (focusMissionId ? focusLive : tab === "encours");
  const shownList = useMemo(() => {
    const list = (projets ? missions : ended).filter(matches);
    const end = (m: any) => m.closed_at || m.end_date || m.updated_at || m.created_at;
    return projets ? list : [...list].sort((a, b) => String(end(b)).localeCompare(String(end(a))));
  }, [projets, missions, ended, matches]);
  const rows: MissionRow[] = useMemo(() => {
    if (!follow || projets) return [];
    const now = new Date();
    return live.filter(matches).flatMap((m) => {
      const f = follow.get(m.id);
      if (!f) return [];
      const author = authorOf(m);
      return [{ mission: m, follow: f, line: missionLine(m, f, author, now), title: tidyTitle(m.title), author, city: cityOf(m), isNew: isNewMission(m, newSince) }];
    }).sort((a, b) => compareMissionLines(a.line, b.line));
  }, [live, follow, projets, matches, newSince]);

  const listOk = !loading && !loadError;
  const todoCount = rows.filter((r) => r.line.group === "todo").length;
  const totalPages = Math.max(1, Math.ceil(shownList.length / PAGE_SIZE));
  const paginated = shownList.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);
  // Seules les publications encore en ligne : sinon l'alerte reste allumée et on cesse de la regarder.
  const suspects = listOk ? missions.filter((m) => isLiveMission(m) && mentionsMoney(m)) : [];
  const pendingProjets = projets ? missions.filter((m) => m.notify_after && new Date(m.notify_after).getTime() > Date.now()) : [];

  // ------------------------------------------------------------- gestes
  const afterGesture = () => { setFollowNonce((n) => n + 1); refreshAdminBadges(); };
  const logGesture = async (id: string, kind: "author_written" | "helpers_notified" | "shared" | "broadcast_sent", ids: string[] = []) => {
    const { error } = await supabase.rpc("admin_log_mission_gesture" as any, { p_mission_id: id, p_kind: kind, p_target_ids: ids });
    if (error) { console.error("admin_log_mission_gesture:", error); toast.error("Le geste est fait, mais il n'est pas inscrit : le besoin reste dans la liste."); }
    afterGesture();
  };

  const missionLink = (m: any) => ({ label: "Voir la publication", to: publicPath(m) });
  const writeToAuthor = (m: any, topic: MemberDraftTopic, lines: string[]) => {
    if (!m.user_id) return;
    const f = follow?.get(m.id);
    setWriteGesture({ id: m.id, kind: "author_written", ids: [m.user_id] });
    setWriteTarget({
      userId: m.user_id,
      userName: authorOf(m) || "l'auteur",
      channel: "message",
      drafts: memberMessageDrafts(topic, { name: authorOf(m), city: cityOf(m), missionTitle: m.title, otherName: f?.keptName, datesLabel: missionPeriod(m) }),
      context: { lines: [`« ${tidyTitle(m.title)} »${m.city ? `, ${cityOf(m)}` : ""}${missionPeriod(m) ? `, ${missionPeriod(m)}` : ""}.`, ...lines], link: missionLink(m) },
    });
  };
  /** Le texte suit la situation, depuis la ligne comme depuis le menu. */
  const openAuthor = (m: any) => {
    const f = follow?.get(m.id);
    const lines: string[] = [];
    if (f?.keptAt) lines.push(`${f.keptName || "Une personne"} : retenue le ${shortDay(f.keptAt)}.`);
    if (f?.lastWordAt) lines.push(`Dernier message le ${shortDay(f.lastWordAt)}, de ${f.lastWord === "author" ? authorOf(m) || "l'auteur" : f.keptName}.`);
    if (f?.keptSeenAt) lines.push(`Dernière visite de ${f.keptName} le ${shortDay(f.keptSeenAt)}${m.poster?.last_seen_at ? `, de ${authorOf(m) || "l'auteur"} le ${shortDay(m.poster.last_seen_at)}` : ""}.`);
    else if (m.poster?.last_seen_at) lines.push(`Dernière visite de ${authorOf(m) || "l'auteur"} le ${shortDay(m.poster.last_seen_at)}.`);
    const kind = missionKind(m);
    const topic: MemberDraftTopic = m.status === "in_progress" ? (f?.lastWord === "helper" ? "mission_kept_waiting" : "mission_kept_silent")
      : kind === "home_sit" ? "mission_to_sit" : kind === "helper_offer" ? "helper_offer"
        : (f?.responses ?? 0) > 0 ? "mission_waiting" : "mission_no_answer";
    writeToAuthor(m, topic, lines);
  };

  const writeToResponder = (m: any, person: { id: string; name: string }) => {
    setResponderPick(null);
    setWriteGesture({ id: m.id, kind: "helpers_notified", ids: [person.id] });
    setWriteTarget({
      userId: person.id,
      userName: person.name,
      channel: "message",
      drafts: memberMessageDrafts("responder_author_away", { name: person.name, ownerName: authorOf(m), missionTitle: m.title }),
      context: {
        lines: [`A répondu à « ${tidyTitle(m.title)} ».`, m.poster?.last_seen_at ? `Dernière visite de ${authorOf(m) || "l'auteur"} le ${shortDay(m.poster.last_seen_at)}.` : ""].filter(Boolean),
        link: missionLink(m),
      },
    });
  };
  /** Auteur absent : chaque personne qui attend reçoit son propre mot. */
  const openResponders = async (m: any, ids: string[]) => {
    if (!ids.length) return;
    const { data, error } = await supabase.from("profiles").select("id, first_name").in("id", ids);
    if (error) {
      reportAdminReadError("Entraide : personnes qui ont répondu", error);
      toast.error("Lecture des personnes qui ont répondu impossible");
      return;
    }
    const byId = new Map((data || []).map((p: any) => [p.id, p]));
    const people = ids.map((id) => ({ id, name: properName((byId.get(id) as any)?.first_name || "") || "Membre" }));
    if (people.length === 1) writeToResponder(m, people[0]);
    else setResponderPick({ mission: m, people });
  };

  const openMakeKnown = (m: any) => {
    const f = follow?.get(m.id);
    setMakeKnown({
      id: m.id, slug: m.slug ?? null, title: tidyTitle(m.title), author: authorOf(m), city: cityOf(m), dates: missionDates(m), createdAt: m.created_at ?? null,
      notified: f?.notified ?? 0, responses: f?.responses ?? 0, helpersLeft: f?.helpersLeft ?? 0, blocked: proximityBlockReason(m),
    });
  };

  const onAction = (r: MissionRow) => {
    switch (r.line.action) {
      case "notify": return void openResponders(r.mission, r.follow.toNotifyIds);
      case "make_known": return openMakeKnown(r.mission);
      default: return openAuthor(r.mission);
    }
  };

  const releaseProjet = async (id: string) => {
    setReleasingId(id);
    const { error } = await (supabase as any).rpc("admin_release_projet", { _mission_id: id });
    setReleasingId(null);
    if (error) { toast.error("Diffusion impossible"); return; }
    if (await logAdminAction("release_projet", id)) toast.success("Projet diffusé");
    else toast.warning("Projet diffusé, journal à compléter.");
    void fetchMissions();
  };

  // ------------------------------------------- clore, masquer, restaurer, supprimer
  const CONFIRM = {
    close: { title: "Clore", text: "Le besoin passe en « Clôturée par l'équipe » et quitte les listes du site. Les personnes qui avaient répondu reçoivent une notification « Ce besoin est clos ».", action: "Clore le besoin", journal: "small_mission_close", done: "Besoin clos" },
    hide: { title: "Masquer", text: "Le besoin est retiré du site. Vous pourrez le restaurer plus tard.", action: "Masquer", journal: "small_mission_hide", done: "Besoin masqué" },
    restore: { title: "Restaurer", text: "Le besoin retrouve son état d'avant masquage.", action: "Restaurer", journal: "small_mission_restore", done: "Besoin restauré" },
    delete: { title: "Supprimer", text: "Cette action est irréversible. Le besoin et toutes ses réponses seront supprimés.", action: "Supprimer", journal: "", done: "Besoin supprimé" },
  } as const;
  const runConfirm = async () => {
    if (!confirm) return;
    const { kind, mission: m } = confirm;
    const c = CONFIRM[kind];
    setConfirmBusy(true);
    let failure: string | null = null;
    if (kind === "delete") {
      const { data, error } = await supabase.functions.invoke("admin-delete-small-mission", { body: { missionId: m.id } });
      if (error || !data?.success) failure = (data as any)?.error || error?.message || "réponse illisible";
    } else {
      const now = new Date().toISOString();
      const patch = kind === "close" ? { status: "completed", close_reason: "manual_admin", closed_at: now }
        : kind === "restore" ? { status: m.status_before_hidden || "open", status_before_hidden: null, hidden_by: null, hidden_at: null }
          // Lot A9 : statut mémorisé pour que « Restaurer » le rende tel quel.
          : { status_before_hidden: m.status !== "cancelled" ? m.status : null, status: "cancelled", hidden_by: adminUser?.id ?? null, hidden_at: now };
      const { error } = await supabase.from("small_missions").update(patch as any).eq("id", m.id);
      failure = error?.message ?? null;
    }
    if (failure) { setConfirmBusy(false); toast.error(`${c.title} : impossible. ${failure}`); return; }
    if (!c.journal || (await logAdminAction(c.journal, m.id))) toast.success(c.done);
    else toast.warning(`${c.done}, journal à compléter.`);
    setConfirmBusy(false);
    setConfirm(null);
    void fetchMissions();
    refreshAdminBadges();
  };

  const exportCsv = () => {
    if (!follow) return;
    const list = showBoard ? rows.map((r) => r.mission) : shownList;
    const csv = buildCsv(
      ["Titre", "Auteur", "Catégorie", "Ville", "Publié le", "Situation", "Prévenus", "Réponses", "Vues uniques"],
      list.map((m) => {
        const f = follow.get(m.id);
        return [
          m.title, `${m.poster?.first_name || ""} ${m.poster?.last_name || ""}`.trim(), missionCategoryLabel(m.category), m.city || "",
          format(new Date(m.created_at), "yyyy-MM-dd"), missionSituation(m).label,
          f ? String(f.notified) : "", f ? String(f.responses) : "", String(m.view_count ?? 0),
        ];
      }),
    );
    downloadCsv(csv, `${projets ? "projets" : showBoard ? "entraide-en-cours" : "entraide-termines"}-${format(new Date(), "yyyy-MM-dd")}.csv`);
  };

  const renderMenu = (m: any) => {
    const onLine = isLiveMission(m);
    return (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" aria-label={`Autres gestes, ${tidyTitle(m.title)}`} className="h-11 w-11 shrink-0"><MoreHorizontal className="h-4 w-4" /></Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-64">
          <DropdownMenuItem onSelect={() => navigate(publicPath(m))}><Eye className="h-4 w-4 mr-2" /> Voir la publication</DropdownMenuItem>
          {m.user_id && <DropdownMenuItem onSelect={() => navigate(`/admin/users?user=${m.user_id}`)}><UserRound className="h-4 w-4 mr-2" /> Fiche de l'auteur</DropdownMenuItem>}
          {onLine && m.user_id && !projets && <DropdownMenuItem onSelect={() => openAuthor(m)}><PenLine className="h-4 w-4 mr-2" /> Écrire à {authorOf(m) || "l'auteur"}</DropdownMenuItem>}
          {m.status === "open" && !projets && <DropdownMenuItem onSelect={() => openMakeKnown(m)}><Share2 className="h-4 w-4 mr-2" /> Faire connaître</DropdownMenuItem>}
          {m.status === "open" && projets && <DropdownMenuItem onSelect={() => setProjetMail(m)}><Send className="h-4 w-4 mr-2" /> Envoyer aux inscrits à proximité</DropdownMenuItem>}
          <DropdownMenuSeparator />
          {onLine && <DropdownMenuItem onSelect={() => setConfirm({ kind: "close", mission: m })} data-testid="menu-close-mission"><CheckCircle2 className="h-4 w-4 mr-2" /> Clore</DropdownMenuItem>}
          {m.status !== "cancelled" ? <DropdownMenuItem onSelect={() => setConfirm({ kind: "hide", mission: m })}><Archive className="h-4 w-4 mr-2" /> Masquer</DropdownMenuItem>
            : m.hidden_by ? <DropdownMenuItem onSelect={() => setConfirm({ kind: "restore", mission: m })}><RotateCcw className="h-4 w-4 mr-2" /> Restaurer</DropdownMenuItem> : null}
          <DropdownMenuItem className="text-destructive focus:text-destructive" onSelect={() => setConfirm({ kind: "delete", mission: m })}><Trash2 className="h-4 w-4 mr-2" /> Supprimer</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    );
  };

  const endLabel = (m: any) => {
    if (isEndedOffer(m) && isLiveMission(m)) return `Offre finie le ${shortDay(m.end_date)}, close cette nuit`;
    const s = missionSituation(m);
    return `${s.label}${m.closed_at ? `, le ${shortDay(m.closed_at)}` : ""}`;
  };
  const resultLabel = (m: any) => {
    const f = follow?.get(m.id);
    if (!f) return followError ? "Indisponible" : "…";
    const told = f.notified > 0 ? ` · ${f.notified} prévenu${f.notified > 1 ? "s" : ""}` : "";
    if (f.keptName) return `${f.responses} réponse${f.responses > 1 ? "s" : ""}, aide retenue : ${f.keptName}`;
    return `${f.responses > 0 ? `${f.responses} réponse${f.responses > 1 ? "s" : ""}, sans personne retenue` : "Aucune réponse"}${told}`;
  };

  const liveCount = projets ? otherCount?.live : listOk ? live.length : undefined;
  const endedCount = projets ? (otherCount ? otherCount.total - otherCount.live : undefined) : listOk ? ended.length : undefined;
  const projetCount = projets ? (listOk ? missions.length : undefined) : otherCount?.total;
  const TABS: { key: Tab; label: string; count?: number }[] = [
    { key: "encours", label: "En cours", count: liveCount },
    { key: "termines", label: "Terminés", count: endedCount },
    { key: "sorties", label: "Sorties", count: outings?.counters.upcoming_open },
    { key: "balades", label: "Balades", count: walksToReview },
    { key: "projets", label: "Projets", count: projetCount },
    { key: "chiffres", label: "Chiffres" },
  ];
  const outingTodo = (outings?.outings ?? []).filter((o) => outingLine(o).group === "todo").length;
  const outingsUpcoming = outings?.counters.upcoming_open ?? 0;
  const description = chiffres ? "Où les besoins avancent, et où ils s'arrêtent."
    : balades
    ? walksToReview === undefined ? "Les balades partagées par les membres."
      : walksToReview === 0 ? "Aucune balade à relire." : `${walksToReview} balade${walksToReview > 1 ? "s" : ""} à relire.`
    : sorties
    ? !outings ? "Les sorties proposées par les membres."
      : `${outingTodo === 0 ? "Tout est à jour." : `${outingTodo} sortie${outingTodo > 1 ? "s demandent" : " demande"} un geste.`} ${outingsUpcoming === 0 ? "Aucune sortie à venir." : `${outingsUpcoming} sortie${outingsUpcoming > 1 ? "s" : ""} à venir.`}`
    : projets ? "Les projets participatifs publiés par les membres."
    : tab === "termines" ? "Ce que les besoins sont devenus."
      : !listOk || !follow ? "Les besoins publiés par les membres."
        : todoCount === 0 ? "Tout est à jour." : `${todoCount} besoin${todoCount > 1 ? "s demandent" : " demande"} un geste.`;

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title={tab === "projets" ? "Projets" : "Entraide & sorties"}
        description={description}
      />
      {missionsTruncated && <p role="status" className="text-sm text-warning">{TRUNCATED_NOTICE}</p>}

      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-border">
        <div ref={tabsRef} className="flex max-w-full gap-5 overflow-x-auto overflow-y-hidden pb-px [scrollbar-width:none]" role="tablist" aria-label="Entraide et sorties">
          {TABS.map((t) => {
            const on = tab === t.key;
            return (
              <button key={t.key} type="button" role="tab" aria-selected={on} onClick={() => switchTab(t.key)}
                className={`-mb-px min-h-11 whitespace-nowrap border-b-[3px] text-[15px] ${on ? "border-primary font-semibold text-primary" : "border-transparent text-muted-foreground hover:text-foreground"}`}>
                {t.label}{t.count !== undefined ? ` · ${t.count}` : ""}
              </button>
            );
          })}
        </div>
        {!chiffres && <div className="relative mb-2 w-full sm:w-72">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input type="search" aria-label="Rechercher" placeholder={balades ? "Balade, prénom ou ville" : sorties ? "Sortie, prénom ou ville" : "Besoin, prénom ou ville"} value={search} onChange={(e) => setSearch(e.target.value)} className="min-h-11 rounded-full pl-10" />
        </div>}
      </div>

      {!apart && loadError && <ErrorState detail={`Liste : ${loadError}`} onRetry={fetchMissions} />}
      {!apart && followError && <ErrorState detail="Suivi des besoins" onRetry={() => setFollowNonce((n) => n + 1)} />}
      {!apart && focusMissionId && (
        <UrlFilterNotice
          label="Filtré sur un besoin"
          notFound={listOk && !missions.some((m) => m.id === focusMissionId)}
          notFoundText={projets ? "Ce besoin se trouve dans l'onglet Entraide, ou a été supprimé." : "Ce besoin se trouve dans l'onglet Projets, ou a été supprimé."}
          onClear={clearFocusMission}
        />
      )}
      {!apart && suspects.length > 0 && (
        <div className="flex items-start gap-3 rounded-2xl border border-warning-border bg-warning-soft p-4 text-sm" data-testid="mission-money">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-warning" />
          <p>Mention d'argent à vérifier : {suspects.map((m, i) => (
            <span key={m.id}>{i > 0 && ", "}<button type="button" className="underline underline-offset-2" onClick={() => navigate(publicPath(m))}>{tidyTitle(m.title)}</button></span>
          ))}.</p>
        </div>
      )}

      {projets && projetKpisError && <ErrorState detail="Indicateurs des projets" onRetry={() => setProjetNonce((n) => n + 1)} />}
      {projets && !projetKpisError && projetKpis && projetKpis.published >= PROJET_KPI_MIN && (
        <dl className="grid grid-cols-2 gap-3 md:grid-cols-4" data-testid="projet-kpis">
          {[
            ["Projets publiés", `${projetKpis.published}, dont ${projetKpis.open} ouverts`],
            ["Candidatures par projet, médiane", projetKpis.median_responses != null ? Number(projetKpis.median_responses).toLocaleString("fr-FR", { maximumFractionDigits: 1 }) : "·"],
            ["Projets pourvus", `${projetKpis.closed_filled} sur ${projetKpis.closed_count} clôturés`],
            ["Membres qui gardent aussi", String(projetKpis.cross_members)],
          ].map(([label, value]) => (
            <div key={label} className="rounded-2xl border border-border bg-card p-4"><dt className="text-sm text-muted-foreground">{label}</dt><dd className="mt-1 text-lg font-semibold tabular-nums text-foreground">{value}</dd></div>
          ))}
        </dl>
      )}
      {pendingProjets.length > 0 && (
        <section className="space-y-2 rounded-2xl border border-border bg-card p-4">
          <p className="text-sm text-muted-foreground">Projets déjà visibles sur le site, annonce aux membres à venir.</p>
          <ul className="space-y-2">
            {pendingProjets.map((p) => (
              <li key={p.id} className="flex flex-wrap items-center gap-3">
                <button type="button" className="text-left text-sm font-medium text-primary hover:underline" onClick={() => navigate(publicPath(p))}>{p.title}</button>
                <Badge variant="secondary">Annonce prévue le {shortDay(p.notify_after)}</Badge>
                {/* Lot ADM18 (lot A E2, lot C P3) : diffuser prévient des membres, après confirmation. */}
                <ConfirmDialog
                  trigger={<Button size="sm" variant="outline" disabled={releasingId === p.id}><Send className="h-4 w-4 mr-2" /> Valider et diffuser</Button>}
                  title={`Diffuser « ${p.title} » maintenant ?`}
                  description="Les membres à proximité reçoivent le projet tout de suite, sans attendre la date prévue."
                  confirmLabel="Diffuser"
                  onConfirm={() => releaseProjet(p.id)}
                />
              </li>
            ))}
          </ul>
        </section>
      )}

      {chiffres ? <FiguresTab onSeeWaiting={() => switchTab("encours")} /> : balades ? <WalksTab search={search} /> : sorties ? (
        <>
          {focusOutingId && (
            <UrlFilterNotice
              label="Filtré sur une sortie"
              notFound={!!outings && !outings.outings.some((o) => o.id === focusOutingId)}
              notFoundText="Cette sortie a été supprimée."
              onClear={() => switchTab("sorties")}
            />
          )}
          <OutingsTab search={search} isMobile={isMobile} focusId={focusOutingId} />
        </>
      ) : loading || (showBoard && !follow && !followError) ? (
        <p role="status" className="py-8 text-center text-muted-foreground">Chargement…</p>
      ) : loadError || (showBoard && followError) ? null : showBoard ? (
        <EntraideBoard rows={rows} isMobile={isMobile} renderMenu={(r) => renderMenu(r.mission)} onAction={onAction} />
      ) : shownList.length === 0 ? (
        <p className="rounded-2xl border border-border bg-card p-5 text-sm text-muted-foreground">{projets ? "Aucun projet à afficher." : "Aucun besoin à afficher."}</p>
      ) : (
        <>
          <ul className="divide-y divide-border rounded-2xl border border-border bg-card" data-testid="mission-ended">
            {paginated.map((m) => (
              <li key={m.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 px-4 py-3 md:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)_minmax(0,1fr)_auto]" data-testid="mission-ended-row">
                <div className="min-w-0">
                  <p className="line-clamp-2 font-semibold leading-snug text-foreground">{tidyTitle(m.title)}</p>
                  <p className="text-sm text-muted-foreground">{[authorOf(m) || "Membre", cityOf(m)].filter(Boolean).join(", ")}</p>
                </div>
                <p className="col-start-1 text-sm text-muted-foreground md:col-start-auto">{endLabel(m)}</p>
                <p className="col-start-1 text-sm text-muted-foreground md:col-start-auto">{resultLabel(m)}</p>
                <div className="col-start-2 row-span-3 row-start-1 self-center md:col-start-auto md:row-span-1">{renderMenu(m)}</div>
              </li>
            ))}
          </ul>
          {totalPages > 1 && (
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm text-muted-foreground">Page {page + 1} sur {totalPages}</p>
              <div className="flex gap-2">
                <Button variant="outline" className="min-h-11 rounded-full" disabled={page === 0} onClick={() => setPage((p) => Math.max(0, p - 1))}>Précédents</Button>
                <Button variant="outline" className="min-h-11 rounded-full" disabled={page + 1 >= totalPages} onClick={() => setPage((p) => p + 1)}>Suivants</Button>
              </div>
            </div>
          )}
        </>
      )}
      <div className="flex flex-wrap gap-x-6">
        {!apart && <Button variant="link" className="min-h-11 px-0" onClick={exportCsv} disabled={!follow || !listOk}><Download className="mr-2 h-4 w-4" /> Exporter en CSV</Button>}
      </div>

      <WriteToMemberDialog
        target={writeTarget}
        onClose={() => { setWriteTarget(null); setWriteGesture(null); }}
        onSent={() => { if (writeGesture) void logGesture(writeGesture.id, writeGesture.kind, writeGesture.ids); }}
      />
      <MakeKnownDialog target={makeKnown} onClose={() => setMakeKnown(null)} onDone={(kind) => { if (makeKnown) void logGesture(makeKnown.id, kind); }} />

      <Dialog open={!!responderPick} onOpenChange={(open) => { if (!open) setResponderPick(null); }}>
        <DialogContent>
          <DialogHeader><DialogTitle>Prévenir qui a répondu</DialogTitle></DialogHeader>
          <DialogDescription>Chaque personne reçoit son propre message, à relire avant l'envoi.</DialogDescription>
          <ul className="space-y-2">
            {responderPick?.people.map((p) => (
              <li key={p.id} className="flex items-center justify-between gap-2">
                <span>{p.name}</span>
                <Button className="min-h-11 rounded-full" onClick={() => writeToResponder(responderPick.mission, p)} data-testid="write-responder">Écrire à {p.name}</Button>
              </li>
            ))}
          </ul>
        </DialogContent>
      </Dialog>

      <Dialog open={!!confirm} onOpenChange={(open) => { if (!open && !confirmBusy) setConfirm(null); }}>
        <DialogContent>
          <DialogHeader><DialogTitle>{confirm ? `${CONFIRM[confirm.kind].title} « ${tidyTitle(confirm.mission.title)} » ?` : ""}</DialogTitle></DialogHeader>
          <DialogDescription>{confirm && CONFIRM[confirm.kind].text}</DialogDescription>
          <DialogFooter className="gap-2">
            <Button variant="outline" className="min-h-11 rounded-full" onClick={() => setConfirm(null)} disabled={confirmBusy}>Annuler</Button>
            <Button variant={confirm?.kind === "delete" || confirm?.kind === "hide" ? "destructive" : "default"} className="min-h-11 rounded-full" onClick={() => void runConfirm()} disabled={confirmBusy} data-testid="confirm-mission">
              {confirmBusy ? "En cours…" : confirm ? CONFIRM[confirm.kind].action : ""}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!projetMail} onOpenChange={(open) => { if (!open) { setProjetMail(null); setFollowNonce((n) => n + 1); } }}>
        <DialogContent className="max-h-[90vh] max-w-3xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Envoyer aux inscrits à proximité</DialogTitle>
            <DialogDescription>{projetMail?.title}. Vérifiez l'aperçu, puis confirmez pour envoyer.</DialogDescription>
          </DialogHeader>
          {projetMail && <ProximityCampaignCard key={projetMail.id} initialMissionId={projetMail.id} initialRadiusKm={15} autoPreview hideHeader />}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminSmallMissions;
