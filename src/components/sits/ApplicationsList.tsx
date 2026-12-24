import LoadFailed from "@/components/shared/LoadFailed";
import { saveQuietly } from "@/lib/checkedWrite";
import { useState, useEffect, useMemo } from "react";
import { getMemberAvatarUrl, getMemberPublicFirstName, getMemberInitial, isMemberLinkable } from "@/lib/memberUtils";
import { logger } from "@/lib/logger";

import { useAcceptApplication } from "@/hooks/useAcceptApplication";
import { Link } from "@/lib/router-compat";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { candidateDistanceKm } from "@/lib/candidateDistance";
import { Button } from "@/components/ui/button";
import { toast } from "@/hooks/use-toast";
import { declineApplication, KIND_DECLINE_MESSAGES } from "@/lib/applicationDecline";
import {
  Star, MapPin, CheckCircle2,
  ChevronDown,
} from "lucide-react";
import { useNavigate } from "@/lib/router-compat";
import VerifiedBadge from "@/components/profile/VerifiedBadge";
import EmergencyBadge from "@/components/profile/EmergencyBadge";
import TrustHaloAvatar from "@/components/sitters/TrustHaloAvatar";
import ProAvatarBadge from "@/components/badges/ProAvatarBadge";
import ProBadge from "@/components/badges/ProBadge";
import { specialtyLabel } from "@/lib/proSpecialties";
import { PricingRecipientNotice } from "@/components/pricing/PricingNotices";
import OwnerToSitterAffinity from "@/components/matching/OwnerToSitterAffinity";
import { computeAffinityResultFull, type AffinitySitterInput, type AffinityOwnerInput } from "@/lib/affinityScore";
import { useViewerOwnerForAffinity } from "@/hooks/useViewerOwnerForAffinity";

import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,
} from "@/components/ui/dialog";
import { differenceInDays, parseISO, formatDistanceToNow } from "date-fns";
import { fr } from "date-fns/locale";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { avatarImageUrl } from "@/lib/storageImage";
import { usePublicGrades } from "@/hooks/useKeysGrades";
import { usePublicCardsMany } from "@/hooks/useKeysRewards";
import { cardImage } from "@/lib/keysMenagerie";
import { GradeEmblem } from "@/components/keys/GradeInfo";
import { gradeTitle, isPublicLevel } from "@/lib/keysGrades";
import emptyApplications from "@/assets/aquarelles/accueil-rencontre-440.webp";
import { sitterProfileHref } from "@/lib/sitterProfileV2";
import { otherCandidatesNotice, ACCEPT_UNDO_LINE } from "@/lib/acceptCopy";

interface ApplicationsListProps {
  sitId: string;
  sitTitle: string;
  petNames: string[];
  startDate: string;
  endDate: string;
  propertyId: string;
  sitStatus?: string;
  /**
   * Filtre segmenté injecté par OwnerSitView (chips "À traiter", "Vues", etc.).
   * Quand défini, la liste active n'affiche que ces statuts.
   * "declined" force l'ouverture de la section refusées seule.
   */
  statusFilter?: "pending" | "viewed" | "discussing" | "declined" | null;
}

const statusStyles: Record<string, { label: string; className: string }> = {
  pending: { label: "En attente", className: "bg-primary/10 text-primary" },
  viewed: { label: "En attente", className: "bg-primary/10 text-primary" },
  discussing: { label: "En discussion", className: "bg-accent text-foreground" },
  accepted: { label: "Acceptée", className: "bg-primary/10 text-primary" },
  rejected: { label: "Déclinée", className: "bg-muted text-muted-foreground" },
  cancelled: { label: "Annulée", className: "bg-muted text-muted-foreground" },
};

const statusOrder: Record<string, number> = {
  pending: 0, viewed: 0, discussing: 1, accepted: 2, rejected: 3, cancelled: 4,
};

const ApplicationsList = ({ sitId, sitTitle, petNames, startDate, endDate, propertyId, sitStatus, statusFilter = null }: ApplicationsListProps) => {
  const { user } = useAuth();
  const { owner: viewerOwner } = useViewerOwnerForAffinity();
  // État initial indéterminé (undefined, pas null) : la valeur réelle est
  // toujours relue depuis l'annonce. Règle du 21/08/2026, verrouillée par
  // affinity-input-parity.test.ts (aucun null littéral sur une surface qui
  // dispose d'une annonce).
  const [sitContext, setSitContext] = useState<{ accepts_sitter_pets: any; accepts_sitter_children: any }>({ accepts_sitter_pets: undefined, accepts_sitter_children: undefined });
  const [applications, setApplications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [confirmApp, setConfirmApp] = useState<any>(null);
  const [declineApp, setDeclineApp] = useState<any>(null);
  const [declineMessage, setDeclineMessage] = useState("");
  const [declineCustom, setDeclineCustom] = useState(false);
  const [declinedOpen, setDeclinedOpen] = useState(true);
  const [sortMode, setSortMode] = useState<"affinity" | "rating" | "recent">("affinity");
  // Lot CLE2 : grade public des candidats, affiché à côté (l'ordre reste celui choisi).
  const sitterGrades = usePublicGrades(applications.map((a: any) => a.sitter_id));
  // Lot CLE4d : cartes choisies par chaque candidat, une lecture pour la liste.
  const sitterCards = usePublicCardsMany(applications.map((a: any) => a.sitter_id));
  const navigate = useNavigate();
  // Lot L6 : mots aimables partagés avec la page d'une candidature.
  const declineTemplates = KIND_DECLINE_MESSAGES;

  const load = async () => {
    const { data, error } = await supabase
      .from("applications")
      .select("*")
      .eq("sit_id", sitId)
      .order("created_at", { ascending: false });

    setLoadFailed(!!error);
    if (error || !data) {
      setLoading(false);
      return;
    }

    const sitterIds = [...new Set(data.map((a: any) => a.sitter_id).filter(Boolean))] as string[];

    if (sitterIds.length === 0) {
      setApplications([]);
      setLoading(false);
      return;
    }

    // Hydrate les fiches gardiens via la vue publique (RLS-safe).
    // NOTE: `last_name` n'est pas exposé par public_profiles, on l'omet (non consommé en aval).
    // Lot RCH5 : positions approchées (centre de la commune) pour dire la
    // distance du candidat ; le propriétaire choisit le plus proche 6 fois sur 7.
    const [{ data: sitterProfs }, { data: ownerPoint }] = await Promise.all([
      supabase
        .from("public_profiles")
        .select("id, first_name, city, avatar_url, bio, identity_verified, completed_sits_count, is_founder, latitude_approx, longitude_approx")
        .in("id", sitterIds),
      user?.id
        ? supabase.from("public_profiles").select("latitude_approx, longitude_approx").eq("id", user.id).maybeSingle()
        : Promise.resolve({ data: null } as any),
    ]);
    const sitterProfMap = new Map<string, any>();
    (sitterProfs ?? []).forEach((p: any) => sitterProfMap.set(p.id, p));

    // Comptes effacés : la candidature reste lisible, sous un nom neutre.
    const missingSitterIds = sitterIds.filter((id: string) => id && !sitterProfMap.has(id));
    if (missingSitterIds.length > 0) {
      const { data: anon } = await supabase.rpc("get_member_display" as any, { _ids: missingSitterIds });
      (anon as any[] | null)?.forEach((p: any) => {
        sitterProfMap.set(p.id, {
          id: p.id,
          first_name: p.first_name,
          avatar_url: p.avatar_url,
          is_deleted: Boolean(p.is_deleted),
        });
      });
    }
    data.forEach((row: any) => {
      row.sitter = row.sitter_id ? sitterProfMap.get(row.sitter_id) ?? null : null;
      row.distanceKm = candidateDistanceKm(ownerPoint as any, row.sitter);
    });


    const [spRes, revRes, badgeRes, emRes, sitCtxRes] = await Promise.all([
      supabase.from("sitter_profiles_affinity")
        .select("user_id, experience_years, life_pace, lifestyle, availability_during, has_vehicle, has_license, languages, interests, work_during_sit, sensitivities, animal_types, sitter_type, travels_with_children, travels_with_own_animals, special_animal_skills, farm_animals_ok")
        .in("user_id", sitterIds),
      supabase.from("reviews").select("reviewee_id, overall_rating").in("reviewee_id", sitterIds).eq("published", true),
      supabase.from("public_badge_attributions").select("user_id, badge_id").in("user_id", sitterIds),
      supabase.from("emergency_sitter_profiles").select("user_id").in("user_id", sitterIds).eq("is_active", true),
      supabase.from("sits").select("accepts_sitter_pets, accepts_sitter_children").eq("id", sitId).maybeSingle(),
    ]);

    const spMap = new Map<string, any>();
    (spRes.data || []).forEach((r: any) => spMap.set(r.user_id, r));

    const revMap = new Map<string, number[]>();
    (revRes.data || []).forEach((r: any) => {
      const arr = revMap.get(r.reviewee_id) || [];
      arr.push(r.overall_rating);
      revMap.set(r.reviewee_id, arr);
    });

    const badgeGrouped = new Map<string, Map<string, number>>();
    (badgeRes.data || []).forEach((b: any) => {
      const inner = badgeGrouped.get(b.user_id) || new Map<string, number>();
      inner.set(b.badge_id, (inner.get(b.badge_id) || 0) + 1);
      badgeGrouped.set(b.user_id, inner);
    });

    const emSet = new Set<string>((emRes.data || []).map((r: any) => r.user_id));

    const enriched = data.map((app: any) => {
      const sp = spMap.get(app.sitter_id) || null;
      const ratings = revMap.get(app.sitter_id) || [];
      const avgRating = ratings.length > 0
        ? (ratings.reduce((s, n) => s + n, 0) / ratings.length).toFixed(1)
        : null;
      const inner = badgeGrouped.get(app.sitter_id);
      const badgeCounts = inner
        ? Array.from(inner.entries())
            .map(([badge_key, count]) => ({ badge_key, count }))
            .sort((a, b) => b.count - a.count)
        : [];
      // Parité des entrées (verrouillée par affinity-input-parity.test.ts) :
      // l'objet transmis au moteur DOIT porter les 16 champs de
      // AffinitySitterInput. Un champ omis ici produit un score différent de
      // celui du Top 3 ou de la recherche pour le même couple.
      const affinityInput: AffinitySitterInput | null = sp
        ? {
            animal_types: sp.animal_types,
            life_pace: sp.life_pace,
            lifestyle: sp.lifestyle,
            languages: sp.languages,
            interests: sp.interests,
            work_during_sit: sp.work_during_sit,
            availability_during: sp.availability_during,
            sensitivities: sp.sensitivities,
            sitter_type: sp.sitter_type,
            experience_years: sp.experience_years,
            travels_with_children: sp.travels_with_children,
            travels_with_own_animals: sp.travels_with_own_animals,
            special_animal_skills: sp.special_animal_skills,
            farm_animals_ok: sp.farm_animals_ok,
            has_vehicle: sp.has_vehicle,
            has_license: sp.has_license,
          }
        : null;
      return {
        ...app,
        sitterProfile: sp,
        sitterAffinityInput: affinityInput,
        avgRating,
        reviewCount: ratings.length,
        badgeCounts,
        isEmergencySitter: emSet.has(app.sitter_id),
      };
    });

    enriched.sort((a, b) => (statusOrder[a.status] ?? 99) - (statusOrder[b.status] ?? 99));
    setApplications(enriched);
    setSitContext({
      accepts_sitter_pets: (sitCtxRes.data as any)?.accepts_sitter_pets ?? null,
      accepts_sitter_children: (sitCtxRes.data as any)?.accepts_sitter_children ?? null,
    });
    setLoading(false);
  };


  useEffect(() => { load(); }, [sitId]);

  // Chemin unique d'acceptation, partagé avec la messagerie et la fenêtre de retrait.
  const { acceptApplication, accepting, accordDialog } = useAcceptApplication({
    onAccepted: () => { setConfirmApp(null); load(); },
    onAccordClosed: () => { setConfirmApp(null); load(); },
  });

  const handleAccept = async (app: any) => {
    const ok = await acceptApplication({
      applicationId: app.id,
      sitId,
      sitterId: app.sitter_id,
      sitterFirstName: getMemberPublicFirstName(app.sitter, ""),
    });
    if (!ok) { setConfirmApp(null); load(); }
  };


  // Lot MSG2 : un seul déclin à la fois (le 07/12/2026, 3 puis 5 déclins de suite).
  const [declining, setDeclining] = useState(false);
  const handleDecline = async (app: any, message?: string) => {
    if (declining) return;
    setDeclining(true);
    try {
      if (!user) return;
      const changed = await declineApplication({
        applicationId: app.id,
        sitId,
        sitterId: app.sitter_id,
        sitTitle,
        ownerId: user.id,
        message,
      });
      toast({ title: changed ? "Candidature déclinée" : "Cette candidature a déjà reçu une réponse." });
      setDeclineApp(null);
      setDeclineMessage("");
      setDeclineCustom(false);
      load();
    } catch (error) {
      logger.error('handleDecline error', { error: String(error) });
      toast({
        title: "Erreur",
        description: "Impossible de décliner la candidature.",
        variant: "destructive",
      });
    } finally {
      setDeclining(false);
    }
  };

  const handleReinvite = async (app: any) => {
    try {
      // Depuis 2026-07-16 : bascule vers la RPC atomique reopen_application
      // (l'ancienne RPC reinvite_candidat était bloquee par le trigger
      // enforce_application_status_transitions durci).
      const { error } = await supabase.rpc('reopen_application' as any, {
        p_application_id: app.id,
      } as any);
      if (error) throw error;
      toast({
        title: "Candidature rouverte",
        description: `${getMemberPublicFirstName(app.sitter, "Le gardien")} peut reprendre la discussion et repostuler.`,
      });
      load();
    } catch (err: any) {
      toast({
        title: "Impossible de rouvrir la candidature",
        description: err?.message ?? "Une erreur est survenue.",
        variant: "destructive",
      });
    }
  };


  const duration = startDate && endDate
    ? differenceInDays(parseISO(endDate), parseISO(startDate))
    : null;

  const rawActive = applications.filter(a => !["rejected", "cancelled"].includes(a.status));
  const declinedApps = applications.filter(a => ["rejected", "cancelled"].includes(a.status));

  // Précalcul du score d'affinité par candidat : tri, puce colorée ET
  // chiffre affiché utilisent le score BRUT (décision du 23/08/2026,
  // surface CANDIDATURES : 53 candidatures au total, 2,5 par annonce, le
  // chiffre sert à oser dire oui, pas à départager un classement).
  const affinityByApp = useMemo(() => {
    const map = new Map<string, number>();
    if (!viewerOwner) return map;
    const ownerWithSit: AffinityOwnerInput = {
      ...(viewerOwner as AffinityOwnerInput),
      accepts_sitter_pets: sitContext.accepts_sitter_pets ?? undefined,
      accepts_sitter_children: sitContext.accepts_sitter_children ?? undefined,
    };
    rawActive.forEach((app: any) => {
      if (!app.sitterAffinityInput) return;
      // Doctrine : on trie par pertinence, on n'élimine jamais. Le score
      // entre toujours dans le tri ; seul l'affichage du chiffre dépend de
      // `scoreReliable` côté badge.
      const res = computeAffinityResultFull(ownerWithSit, app.sitterAffinityInput);
      map.set(app.id, res.score);
    });
    return map;
  }, [rawActive, viewerOwner, sitContext.accepts_sitter_pets, sitContext.accepts_sitter_children]);

  const activeApps = useMemo(() => {
    let arr = [...rawActive];
    // Filtre segmenté (chips OwnerSitView)
    if (statusFilter === "pending") arr = arr.filter(a => a.status === "pending" || a.status === "viewed" || a.status === "discussing");
    else if (statusFilter === "viewed") arr = arr.filter(a => a.status === "viewed");
    else if (statusFilter === "discussing") arr = arr.filter(a => a.status === "discussing");
    else if (statusFilter === "declined") arr = [];
    const isPending = (s: string) => s === "pending" || s === "viewed";
    arr.sort((a, b) => {
      // Statut "en attente" en tête, quel que soit le tri secondaire.
      const pa = isPending(a.status) ? 0 : 1;
      const pb = isPending(b.status) ? 0 : 1;
      if (pa !== pb) return pa - pb;
      if (sortMode === "affinity") {
        const sa = affinityByApp.get(a.id) ?? -1;
        const sb = affinityByApp.get(b.id) ?? -1;
        if (sa !== sb) return sb - sa;
      } else if (sortMode === "rating") {
        const ra = a.avgRating ? parseFloat(a.avgRating) : -1;
        const rb = b.avgRating ? parseFloat(b.avgRating) : -1;
        if (ra !== rb) return rb - ra;
      }
      // recent (défaut secondaire) : plus récentes d'abord
      const da = new Date(a.created_at ?? 0).getTime();
      const db = new Date(b.created_at ?? 0).getTime();
      return db - da;
    });
    return arr;
  }, [rawActive, sortMode, affinityByApp, statusFilter]);

  // Quand le filtre est sur "declined", on force l'ouverture visuelle.
  const forceDeclinedOnly = statusFilter === "declined";


  if (loading) return <p className="text-sm text-muted-foreground">Chargement des candidatures...</p>;

  const renderCard = (app: any) => {
    const sitter = app.sitter;
    const status = statusStyles[app.status] || statusStyles.pending;
    const completedSits = sitter?.completed_sits_count || 0;
    const isPendingLike = app.status === "pending" || app.status === "viewed";
    const receivedLabel = app.created_at
      ? `Reçue ${formatDistanceToNow(new Date(app.created_at), { addSuffix: true, locale: fr })}`
      : null;
    // Couleur de la puce : score BRUT, le même nombre que celui rendu par
    // OwnerToSitterAffinity juste en dessous (displayKey="score").
    const affinityScore = affinityByApp.get(app.id);
    const affinityClass =
      typeof affinityScore === "number"
        ? affinityScore >= 70
          ? "bg-success/10 text-success"
          : affinityScore >= 50
            ? "bg-warning/10 text-warning-foreground"
            : "bg-muted text-muted-foreground"
        : null;

    return (
      <div key={app.id} className="bg-card border border-border rounded-2xl p-5 mb-4">
        {/* Identité + signaux de confiance */}
        <div className="flex items-start gap-3">
          {(() => {
            const avatarInner = (
              <>
                <TrustHaloAvatar
                  size="h-12 w-12"
                  verified={sitter?.identity_verified}
                  avgRating={app.avgRating ? parseFloat(app.avgRating) : null}
                  sitsCount={completedSits}
                >
                  {getMemberAvatarUrl(sitter) ? (
                    <img src={avatarImageUrl(getMemberAvatarUrl(sitter)!, 48)} alt={`Photo de ${getMemberPublicFirstName(sitter, "gardien")}`} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full rounded-full bg-primary/10 flex items-center justify-center text-primary font-medium text-lg">
                      {getMemberInitial(sitter)}
                    </div>
                  )}
                </TrustHaloAvatar>
                <ProAvatarBadge status={sitter?.pro_status} size="sm" />
                {isPublicLevel(sitterGrades[app.sitter_id]?.level) && (
                  <span className="pointer-events-none absolute -bottom-1 -right-1.5" data-testid="application-grade-badge">
                    <GradeEmblem level={sitterGrades[app.sitter_id].level} city={sitterGrades[app.sitter_id].commune} size={26} />
                  </span>
                )}
              </>
            );
            return isMemberLinkable(sitter) ? (
              <Link to={sitterProfileHref(app.sitter_id, "candidature")} className="shrink-0 relative block" aria-label={`Voir le profil de ${getMemberPublicFirstName(sitter, "ce gardien")}`}>
                {avatarInner}
              </Link>
            ) : (
              <span className="shrink-0 relative block">{avatarInner}</span>
            );
          })()}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              {isMemberLinkable(sitter) ? (
                <Link to={sitterProfileHref(app.sitter_id, "candidature")} className="text-base font-semibold text-foreground hover:underline">
                  {getMemberPublicFirstName(sitter, "Gardien")}
                </Link>
              ) : (
                <span className="text-base font-semibold text-foreground">
                  {getMemberPublicFirstName(sitter, "Gardien")}
                </span>
              )}

              {sitter?.identity_verified && <VerifiedBadge size="sm" />}
              <ProBadge status={sitter?.pro_status} size="sm" />
              {app.isEmergencySitter && <EmergencyBadge size="sm" showTooltip />}
              {receivedLabel && (
                <span className="text-xs text-muted-foreground font-normal">· {receivedLabel}</span>
              )}
            </div>
            {isPublicLevel(sitterGrades[app.sitter_id]?.level) && (
              <p className="text-sm font-semibold text-primary mt-0.5" data-testid="application-grade-title">
                {gradeTitle(sitterGrades[app.sitter_id].level, sitterGrades[app.sitter_id].commune)}
              </p>
            )}
            {(sitterCards[app.sitter_id]?.length ?? 0) > 0 && (
              <ul className="mt-1 flex flex-wrap gap-1.5" aria-label="Cartes choisies" data-testid="application-cards">
                {sitterCards[app.sitter_id].slice(0, 3).map((c) => (
                  <li key={c.code} className="inline-flex items-center gap-1.5 rounded-full border border-[#E4D3BF] bg-[#F6EFE6] py-0.5 pl-1 pr-2.5 text-[12px] text-foreground">
                    <img src={cardImage(c.code)} alt="" loading="lazy" width={400} height={400} className="h-5 w-5 object-contain" />
                    {c.titre}
                  </li>
                ))}
              </ul>
            )}
            {(sitter?.pro_status === "declared" || sitter?.pro_status === "verified") &&
              specialtyLabel(sitter?.pro_specialty) && (
                <p className="text-sm text-muted-foreground mt-0.5">
                  Professionnel : {specialtyLabel(sitter?.pro_specialty)}
                </p>
              )}
            {app.pricing_flag && <PricingRecipientNotice className="mt-1.5" />}
            <div className="flex items-center gap-3 text-sm text-muted-foreground flex-wrap mt-0.5">
              {sitter?.city && (
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3 w-3" />
                  {sitter.city}{typeof app.distanceKm === "number" ? ` · ${app.distanceKm} km` : ""}
                </span>
              )}
              <span>{completedSits} garde{completedSits !== 1 ? "s" : ""} sur Guardiens</span>
              {app.avgRating ? (
                <span className="inline-flex items-center gap-1 text-primary">
                  <Star className="h-3 w-3 fill-current" />
                  {app.avgRating}
                  <span className="text-muted-foreground">({app.reviewCount} avis)</span>
                </span>
              ) : (
                <span className="italic">Aucun avis</span>
              )}
              {app.badgeCounts && app.badgeCounts.length > 0 && (
                <span>
                  {app.badgeCounts.reduce((n: number, b: any) => n + b.count, 0)} écusson{app.badgeCounts.reduce((n: number, b: any) => n + b.count, 0) > 1 ? "s" : ""}
                </span>
              )}
            </div>
            {app.sitterAffinityInput && (
              <div className={`mt-2 inline-flex rounded-full px-2 py-0.5 ${affinityClass ?? ""}`}>
                <OwnerToSitterAffinity
                  sitterProfile={app.sitterAffinityInput}
                  context="owner_applications_list"
                  targetId={app.sitter_id}
                  size="sm"
                  showCta={false}
                  scope="list"
                  displayKey="score"
                />
              </div>
            )}
          </div>
          <span className={`px-3 py-1 rounded-full text-xs font-medium shrink-0 inline-flex items-center gap-1.5 ${status.className}`}>
            {isPendingLike && (
              <span className="relative flex h-1.5 w-1.5" aria-hidden="true">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-60" />
                <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-primary" />
              </span>
            )}
            {status.label}
          </span>
        </div>

        {/* Message du candidat */}
        {app.message && (
          <div className="bg-muted/50 rounded-xl p-3 text-sm text-foreground/80 my-3 italic">
            {app.message}
          </div>
        )}

        {/* CTAs */}
        {(app.status === "pending" || app.status === "viewed") && (
          <div className="flex items-center gap-2 mt-4 flex-wrap">
            <Link
              to={sitterProfileHref(app.sitter_id, "candidature")}
              target="_blank"
              className="border border-border rounded-full px-4 py-2 text-sm text-foreground hover:border-primary transition-colors"
            >
              Voir le profil
            </Link>
            <button
              onClick={async () => {
                if (!user) return;
                const { startConversationAndNavigate } = await import("@/lib/conversation");
                const convId = await startConversationAndNavigate(
                  { otherUserId: app.sitter_id, context: "sit_application", sitId },
                  navigate,
                );
                if (convId) {
                  await saveQuietly(supabase.from("applications").update({ status: "discussing" as any }).eq("id", app.id), "candidature-en-discussion");
                }
              }}
              className="border border-primary text-primary rounded-full px-4 py-2 text-sm hover:bg-primary/10 transition-colors"
            >
              Contacter
            </button>
            <button
              onClick={() => setConfirmApp(app)}
              className="bg-primary text-primary-foreground rounded-full px-4 py-2 text-sm font-medium hover:bg-primary/90 transition-colors"
            >
              Accepter
            </button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => { setDeclineApp(app); setDeclineMessage(KIND_DECLINE_MESSAGES[0]); setDeclineCustom(false); }}
              className="text-muted-foreground hover:text-destructive ml-auto"
            >
              Décliner
            </Button>
          </div>
        )}

        {app.status === "discussing" && (
          <div className="flex items-center gap-2 mt-4 flex-wrap">
            <Link
              to={sitterProfileHref(app.sitter_id, "candidature")}
              target="_blank"
              className="border border-border rounded-full px-4 py-2 text-sm text-foreground hover:border-primary transition-colors"
            >
              Voir le profil
            </Link>
            <button
              onClick={async () => {
                if (!user) return;
                const { startConversationAndNavigate } = await import("@/lib/conversation");
                await startConversationAndNavigate(
                  { otherUserId: app.sitter_id, context: "sit_application", sitId },
                  navigate,
                );
              }}
              className="border border-primary text-primary rounded-full px-4 py-2 text-sm hover:bg-primary/10 transition-colors"
            >
              Contacter
            </button>
            <button
              onClick={() => setConfirmApp(app)}
              className="bg-primary text-primary-foreground rounded-full px-4 py-2 text-sm font-medium hover:bg-primary/90 transition-colors"
            >
              Accepter
            </button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => { setDeclineApp(app); setDeclineMessage(KIND_DECLINE_MESSAGES[0]); setDeclineCustom(false); }}
              className="text-muted-foreground hover:text-destructive ml-auto"
            >
              Décliner
            </Button>
          </div>
        )}

        {app.status === "accepted" && (
          <div className="mt-4 space-y-2">
            <p className="text-sm text-primary font-medium inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4" />
              {sitStatus === "completed" || sitStatus === "archived" ? "Garde terminée" : "Garde confirmée"}
            </p>
            <button
              onClick={async () => {
                const { data: conv } = await supabase
                  .from("conversations").select("id")
                  .eq("sit_id", sitId).eq("sitter_id", app.sitter_id).maybeSingle();
                if (conv) navigate(`/messages?c=${conv.id}`);
                else navigate("/messages");
              }}
              className="inline-block border border-border rounded-full px-4 py-2 text-sm text-foreground hover:border-primary transition-colors"
            >
              Voir la messagerie
            </button>
          </div>
        )}

        {(app.status === "rejected" || app.status === "cancelled") && (
          <div className="flex gap-4 items-center mt-3">
            <Link
              to={sitterProfileHref(app.sitter_id, "candidature")}
              target="_blank"
              className="text-xs text-primary hover:underline"
            >
              Voir le profil →
            </Link>
            <button
              onClick={async () => {
                if (!user) return;
                const { startConversationAndNavigate } = await import("@/lib/conversation");
                await startConversationAndNavigate(
                  { otherUserId: app.sitter_id, context: "sit_application", sitId },
                  navigate,
                );
              }}
              className="text-xs text-primary hover:underline"
            >
              Contacter →
            </button>
            {app.status === "rejected" && sitStatus === "published" && (
              <Button
                variant="outline"
                size="sm"
                onClick={(e) => { e.stopPropagation(); handleReinvite(app); }}
              >
                Rouvrir cette candidature
              </Button>
            )}

          </div>
        )}
      </div>
    );
  };

  return (
    <div>
      {/* Header retiré : OwnerSitView encadre déjà la section avec son propre h2 "Candidatures reçues (N)". */}


      {loadFailed && applications.length === 0 ? (
        <LoadFailed what="Vos candidatures n'ont pas pu s'afficher." onRetry={() => { setLoading(true); void load(); }} />
      ) : applications.length === 0 ? (
        <div className="flex items-center gap-[14px]">
          <img src={emptyApplications} alt="" aria-hidden="true" width={84} height={104} loading="lazy" className="h-[104px] w-[84px] shrink-0 object-contain" />
          <p className="text-[15px] leading-relaxed text-muted-foreground">Chaque candidature s'affiche ici et vous arrive aussi par email.</p>
        </div>
      ) : (
        <>
          {activeApps.length > 1 && (
            <div className="flex items-center justify-end gap-2 mb-3">
              <label htmlFor="app-sort" className="text-xs text-muted-foreground">Trier par</label>
              <Select value={sortMode} onValueChange={(v) => setSortMode(v as any)}>
                <SelectTrigger id="app-sort" className="h-8 w-[180px] text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="affinity">Affinité</SelectItem>
                  <SelectItem value="rating">Note</SelectItem>
                  <SelectItem value="recent">Plus récentes</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}
          {activeApps.map(renderCard)}

          {declinedApps.length > 0 && (
            <Collapsible open={declinedOpen} onOpenChange={setDeclinedOpen}>
              <CollapsibleTrigger className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mt-4 mb-2">
                <ChevronDown className={`h-4 w-4 transition-transform ${declinedOpen ? "rotate-180" : ""}`} />
                Candidatures déclinées ({declinedApps.length})
              </CollapsibleTrigger>
              <CollapsibleContent>
                {declinedApps.map(renderCard)}
              </CollapsibleContent>
            </Collapsible>
          )}
        </>
      )}

      {/* ── Accept Dialog ── */}
      {confirmApp && (
        <Dialog open={!!confirmApp} onOpenChange={() => setConfirmApp(null)}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle className="font-heading">
                Choisir {getMemberPublicFirstName(confirmApp.sitter, "ce gardien")} pour votre garde ?
              </DialogTitle>
              <DialogDescription asChild>
                <div className="space-y-2 text-sm text-muted-foreground" data-testid="rej1-accept-notice">
                  <p className="m-0">La garde est alors confirmée avec {getMemberPublicFirstName(confirmApp.sitter, "ce gardien")}.</p>
                  <p className="m-0">
                    {otherCandidatesNotice(
                      rawActive
                        .filter((a: any) => a.id !== confirmApp.id)
                        .map((a: any) => getMemberPublicFirstName(a.sitter, "")),
                    )}
                  </p>
                  <p className="m-0">{ACCEPT_UNDO_LINE}</p>
                </div>
              </DialogDescription>
            </DialogHeader>
            <div className="flex justify-end gap-2 mt-4">
              <Button variant="outline" onClick={() => setConfirmApp(null)}>Annuler</Button>
              <Button onClick={() => handleAccept(confirmApp)} disabled={accepting}>
                Choisir {getMemberPublicFirstName(confirmApp.sitter, "ce gardien")}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      )}

      {/* ── Decline Dialog ── */}
      {declineApp && (
        <Dialog open={!!declineApp} onOpenChange={(o) => { if (!o) { setDeclineApp(null); setDeclineMessage(""); setDeclineCustom(false); } }}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle className="font-heading">Décliner la candidature de {getMemberPublicFirstName(declineApp.sitter, "ce gardien")} ?</DialogTitle>
              <DialogDescription>
                Le gardien sera notifié. Vous pouvez toujours accepter d'autres candidatures.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-3 mt-2">
              <p className="text-sm font-medium text-foreground">Un mot aimable pour le gardien</p>
              
              {declineTemplates.map((tpl, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => { setDeclineMessage(tpl); setDeclineCustom(false); }}
                  className={`w-full text-left p-3 rounded-lg border text-sm transition-colors ${
                    declineMessage === tpl && !declineCustom
                      ? "border-primary bg-primary/5 text-foreground"
                      : "border-border bg-card text-muted-foreground hover:border-primary/50"
                  }`}
                >
                  {tpl}
                </button>
              ))}

              <button
                type="button"
                onClick={() => { setDeclineCustom(true); if (declineTemplates.includes(declineMessage)) setDeclineMessage(""); }}
                className={`w-full text-left p-3 rounded-lg border text-sm transition-colors ${
                  declineCustom
                    ? "border-primary bg-primary/5 text-foreground"
                    : "border-border bg-card text-muted-foreground hover:border-primary/50"
                }`}
              >
                Écrire un message personnalisé
              </button>

              {declineCustom && (
                <textarea
                  value={declineMessage}
                  onChange={(e) => setDeclineMessage(e.target.value)}
                  placeholder="Votre message au gardien…"
                  maxLength={300}
                  rows={3}
                  className="w-full rounded-lg border border-border bg-background p-3 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary/30"
                />
              )}
            </div>

            <div className="flex justify-end gap-2 mt-4">
              <Button variant="outline" onClick={() => { setDeclineApp(null); setDeclineMessage(""); setDeclineCustom(false); }}>
                Annuler
              </Button>
              <Button
                variant="destructive"
                onClick={() => handleDecline(declineApp, declineMessage)}
                disabled={declining}
                data-testid="msg2-decline-confirm"
              >
                {declining ? "Envoi…" : "Décliner la candidature"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      )}

      {accordDialog}
    </div>
  );
};

export default ApplicationsList;
