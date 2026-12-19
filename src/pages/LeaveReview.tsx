import WalkAfterSit from "@/components/walks/WalkAfterSit";
import SitEndCheck, { SitEndOutcome } from "@/components/review/SitEndCheck";
import { endGate, fetchEndChecks, type EndCheckResult, type EndCheckRow } from "@/lib/sitEndCheck";
import NextDatesSheet from "@/components/review/NextDatesSheet";
import { canProposeFirst } from "@/lib/nextDates";
import { useHideBottomNav } from "@/components/layout/ChromeVisibility";
import { useState, useEffect, useMemo } from "react";
import { useParams, Link, useNavigate, useSearchParams } from "@/lib/router-compat";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { logger } from "@/lib/logger";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/hooks/use-toast";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import { formatFirstName } from "@/lib/formatFirstName";
import { pinceauProps, lavisProps } from "@/lib/lookPreview";
import StarRating from "@/components/reviews/StarRating";
import { BadgeSelector } from "@/components/badges/BadgeSelector";
import AlmaReviewDraftBubble from "@/components/ai/alma/AlmaReviewDraftBubble";
import { trackEvent } from "@/lib/analytics";
import Head from "@/components/seo/Head";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { GOOGLE_REVIEW_URL } from "@/lib/constants";
import { avatarImageUrl } from "@/lib/storageImage";
import {
  isSitReviewable,
  noteFromQuery,
  takeReviewNote,
  REVIEW_COMMENT_MIN,
  reviewStateLine,
  REVIEW_PUBLICATION_RULE,
  REVIEW_STALE_DAYS,
  reviewConversationPair,
} from "@/lib/reviewEligibility";

type ReviewDirection = "owner_to_sitter" | "sitter_to_owner";

type PublicProfilePreview = {
  id: string;
  first_name: string | null;
  avatar_url: string | null;
};

const ownerCriteria = [
  { key: "animal_care_rating", label: "Soin des animaux" },
  { key: "communication_rating", label: "Communication pendant la garde" },
  { key: "housing_respect_rating", label: "Respect du logement" },
  { key: "reliability_rating", label: "Ponctualité / fiabilité" },
] as const;

const sitterCriteria = [
  { key: "listing_accuracy_rating", label: "Exactitude de l'annonce" },
  { key: "welcome_rating", label: "Accueil et passage de relais" },
  { key: "instructions_clarity_rating", label: "Clarté des consignes" },
  { key: "housing_condition_rating", label: "État du logement" },
] as const;

const LeaveReview = () => {
  const { sitId } = useParams<{ sitId: string }>();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user } = useAuth();
  const [sit, setSit] = useState<any>(null);
  const [reviewee, setReviewee] = useState<any>(null);
  const [alreadyReviewed, setAlreadyReviewed] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [showThanks, setShowThanks] = useState(false);

  // Lot FIN3 : la note touchée dans l'email (?note=1 à 5) arrive posée.
  const [noteFromEmail] = useState(() => noteFromQuery(searchParams.get("note")) || takeReviewNote());
  const [overallRating, setOverallRating] = useState(noteFromEmail);
  const [myReview, setMyReview] = useState<any>(null);
  const [nextDatesOpen, setNextDatesOpen] = useState(false);
  const [otherReview, setOtherReview] = useState<{ overall_rating: number | null; comment: string | null } | null>(null);
  const [subRatings, setSubRatings] = useState<Record<string, number>>({});
  const [wouldRecommend, setWouldRecommend] = useState<boolean | null>(null);
  const [comment, setComment] = useState("");
  const [selectedBadges, setSelectedBadges] = useState<string[]>([]);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [usedAlmaDraft, setUsedAlmaDraft] = useState(false);

  const [reviewDirection, setReviewDirection] = useState<ReviewDirection>("owner_to_sitter");

  useEffect(() => {
    if (!sitId || !user) return;

    const load = async () => {
      setLoading(true);
      setLoadError(null);

      const { data: sitData, error: sitError } = await supabase
        .from("sits")
        .select("id, status, title, user_id, start_date, end_date")
        .eq("id", sitId)
        .maybeSingle();

      if (sitError || !sitData) {
        setLoadError("Cette garde est introuvable.");
        setLoading(false);
        return;
      }

      setSit(sitData);

      // Lot X3a (A-08) : une garde terminée puis archivée reste ouverte aux avis.
      if (!isSitReviewable(sitData as any)) {
        setLoading(false);
        return;
      }

      const isOwner = sitData.user_id === user.id;
      const nextDirection: ReviewDirection = isOwner ? "owner_to_sitter" : "sitter_to_owner";
      setReviewDirection(nextDirection);

      let revieweeId = "";

      if (isOwner) {
        const { data: acceptedApplication, error: appError } = await supabase
          .from("applications")
          .select("sitter_id")
          .eq("sit_id", sitId)
          .eq("status", "accepted")
          .maybeSingle();

        if (appError || !acceptedApplication?.sitter_id) {
          setLoadError("Impossible de retrouver le gardien associé à cette garde.");
          setLoading(false);
          return;
        }

        revieweeId = acceptedApplication.sitter_id;
      } else {
        const { data: myAcceptedApplication, error: myAppError } = await supabase
          .from("applications")
          .select("sitter_id")
          .eq("sit_id", sitId)
          .eq("sitter_id", user.id)
          .eq("status", "accepted")
          .maybeSingle();

        if (myAppError || !myAcceptedApplication) {
          setLoadError("Vous ne pouvez laisser un avis que pour une garde que vous avez réellement effectuée.");
          setLoading(false);
          return;
        }

        revieweeId = sitData.user_id;
      }

      const [{ data: rawProfile, error: profileError }, { data: existingReview }] = await Promise.all([
        supabase
          .from("public_profiles" as any)
          .select("id, first_name, avatar_url")
          .eq("id", revieweeId)
          .maybeSingle(),
        supabase
          .from("reviews")
          .select("id, overall_rating, comment, published, created_at, moderation_hidden_at, would_recommend")
          .eq("sit_id", sitId)
          .eq("reviewer_id", user.id)
          .maybeSingle(),
      ]);
      // Lot FIN5 : l'avis de l'autre partie, seulement une fois publié.
      const { data: theirs } = await supabase
        .from("reviews")
        .select("id, overall_rating, comment, published")
        .eq("sit_id", sitId)
        .eq("reviewer_id", revieweeId)
        .eq("published", true)
        .maybeSingle();
      setOtherReview(theirs ?? null);

      const profile = rawProfile as unknown as PublicProfilePreview | null;

      if (profileError || !profile) {
        setLoadError("Impossible de charger la personne à évaluer.");
        setLoading(false);
        return;
      }

      setReviewee(profile);
      setAlreadyReviewed(!!existingReview);
      setMyReview(existingReview ?? null);

      // Lot Z : le couple exact propriétaire, gardien retenu. Un filtre sur
      // l'un ou l'autre participant renvoyait toutes les conversations du
      // propriétaire sur l'annonce et maybeSingle échouait.
      const pair = reviewConversationPair({ isOwnerReview: isOwner, userId: user.id, revieweeId });
      const { data: convRows } = await supabase
        .from("conversations")
        .select("id")
        .eq("sit_id", sitId)
        .eq("owner_id", pair.owner_id)
        .eq("sitter_id", pair.sitter_id)
        .limit(1);
      setConversationId((convRows as { id: string }[] | null)?.[0]?.id ?? null);

      setLoading(false);
    };

    load();
  }, [sitId, user]);

  const isOwnerReview = reviewDirection === "owner_to_sitter";
  const criteria = isOwnerReview ? ownerCriteria : sitterCriteria;
  const dbReviewType = "garde";

  const revieweeFirst = formatFirstName(reviewee?.first_name) || "";
  const intro = useMemo(() => {
    const who = revieweeFirst || (isOwnerReview ? "votre gardien ou gardienne" : "cet hôte");
    if (isOwnerReview) {
      return {
        title: "Votre retour sur la garde",
        subtitle: "Une note et un mot suffisent. Les détails restent au choix.",
        recommendation: `Recommanderiez-vous ${who} ?`,
        placeholder: "Comment la garde s'est passée : échanges, soin des animaux, fiabilité, respect du logement…",
      };
    }

    return {
      title: "Votre retour sur la garde",
      subtitle: "Une note et un mot suffisent. Les détails restent au choix.",
      recommendation: `Recommanderiez-vous ${who} ?`,
      placeholder: "L'expérience vécue : annonce fidèle, accueil, clarté des consignes, état du logement…",
    };
  }, [isOwnerReview, revieweeFirst]);

  // Lot FIN2b : au téléphone, le formulaire prend tout l'écran (comme l'express et « Racontez la journée »).
  useHideBottomNav(!alreadyReviewed);

  // Lot FIN4 : « La garde a bien eu lieu ? » avant le formulaire.
  const [endRows, setEndRows] = useState<EndCheckRow[] | null | undefined>(undefined);
  const [endOutcome, setEndOutcome] = useState<EndCheckResult | null>(null);
  useEffect(() => {
    if (!sitId || !user) return;
    let cancelled = false;
    void fetchEndChecks(sitId).then((rows) => { if (!cancelled) setEndRows(rows); });
    return () => { cancelled = true; };
  }, [sitId, user]);
  useEffect(() => {
    const prev = document.title;
    document.title = alreadyReviewed ? "Votre avis | Guardiens" : "Laisser un avis | Guardiens";
    return () => { document.title = prev; };
  }, [alreadyReviewed]);

  const canSubmit = overallRating > 0 && comment.trim().length >= REVIEW_COMMENT_MIN && wouldRecommend !== null;

  // Lot FIN2b : le bouton reste actif (un trait pâle se lit comme un bouton cassé) et amène au premier manque.
  const missing = [
    overallRating > 0 ? null : { id: "review-field-note", label: "la note" },
    wouldRecommend !== null ? null : { id: "review-field-recommend", label: "Oui ou Non" },
    comment.trim().length >= REVIEW_COMMENT_MIN ? null : { id: "review-field-comment", label: "un mot" },
  ].filter(Boolean) as { id: string; label: string }[];
  const [showMissing, setShowMissing] = useState(false);

  const handleSubmit = async () => {
    if (!canSubmit && missing.length) {
      setShowMissing(true);
      const el = document.getElementById(missing[0].id);
      el?.scrollIntoView({ behavior: "smooth", block: "center" });
      if (el instanceof HTMLTextAreaElement) el.focus({ preventScroll: true });
      void trackEvent("review_submit_blocked", { metadata: { missing: missing.map((m) => m.id) } });
      return;
    }
    if (!canSubmit || !user || !reviewee || !sitId) return;
    setSubmitting(true);

    const payload: Record<string, unknown> = {
      sit_id: sitId,
      reviewer_id: user.id,
      reviewee_id: reviewee.id,
      overall_rating: overallRating,
      comment: comment.trim(),
      would_recommend: wouldRecommend,
      review_type: dbReviewType,
      published: false,
      // Les écussons sont attribués côté base par le trigger
      // `trg_attribute_badges_on_review_publish` uniquement quand l'avis
      // devient publié (réciprocité ou fallback 14 jours). Aucun insert direct
      // dans badge_attributions ici.
      selected_badges: selectedBadges,
    };

    criteria.forEach((criterion) => {
      if (subRatings[criterion.key]) payload[criterion.key] = subRatings[criterion.key];
    });

    const { error } = await supabase.from("reviews").insert(payload as any);

    if (error) {
      toast({
        title: "Erreur",
        description: error.message || "Impossible de soumettre l'avis.",
        variant: "destructive",
      });
      setSubmitting(false);
      return;
    }

    trackEvent(
      usedAlmaDraft ? "alma_review_submitted_with_draft" : "alma_review_submitted_without_draft",
      { metadata: { sit_id: sitId, role: isOwnerReview ? "owner" : "sitter" } },
    );



    // Send email to the other party inviting them to leave their review
    try {
      const { data: rawRevieweeProfile } = await supabase
        .from("public_profiles" as any)
        .select("first_name")
        .eq("id", reviewee.id)
        .maybeSingle();

      const revieweeProfile = rawRevieweeProfile as unknown as Pick<PublicProfilePreview, "first_name"> | null;

      const { data: reviewerProfile } = await supabase
        .from("profiles")
        .select("first_name")
        .eq("id", user.id)
        .maybeSingle();

      // Get reviewee's email via auth, we need to find it from the conversation or profile
      // The reviewee email is fetched from auth.users via edge function
      const revieweeEmail = await (async () => {
        // We can get email from the profiles table if available, otherwise skip
        const { data: authData } = await supabase.rpc("get_user_email_for_notification" as any, { target_user_id: reviewee.id });
        return authData as string | null;
      })().catch(() => null);

      if (revieweeEmail) {
        await supabase.functions.invoke("send-transactional-email", {
          body: {
            templateName: "review-received",
            recipientEmail: revieweeEmail,
            idempotencyKey: `review-received-${sitId}-${reviewee.id}`,
            templateData: {
              firstName: revieweeProfile?.first_name || "",
              reviewerName: reviewerProfile?.first_name || "",
              sitTitle: sit.title || "",
              sitId,
            },
          },
        });
      }
    } catch (e) {
      // Non-blocking: don't prevent the review from being submitted
      logger.warn("Email notification failed", { err: String(e) });
    }

    // Lot Z : conversation de la garde lue au chargement sur le couple exact
    // (reviewConversationPair), jamais par un filtre « l'un ou l'autre ».
    if (conversationId) {
      await supabase.from("messages").insert({
        conversation_id: conversationId,
        sender_id: user.id,
        content: `Un avis a été laissé. ${wouldRecommend ? "Recommandation positive." : ""}`.trim(),
        is_system: true,
      } as any);
    }

    toast({
      title: "Avis envoyé !",
      description: REVIEW_PUBLICATION_RULE,
    });
    // Lot FIN5 : la page montre l'avis déposé et la suite, la fenêtre « Merci » par-dessus.
    setMyReview({ overall_rating: overallRating, comment: comment.trim(), published: false, created_at: new Date().toISOString(), moderation_hidden_at: null, would_recommend: wouldRecommend });
    setAlreadyReviewed(true);
    setSubmitting(false);
    setShowThanks(true);
  };

  const closeThanksAndLeave = () => {
    setShowThanks(false);
  };

  if (loading) return <div className="p-6 text-muted-foreground">Chargement...</div>;

  if (loadError) {
    return (
      <div className="p-6 md:p-10 max-w-2xl mx-auto text-center space-y-4">
        <p className="text-lg font-heading font-semibold">Impossible de laisser cet avis</p>
        <p className="text-sm text-muted-foreground">{loadError}</p>
        <div className="flex justify-center gap-3">
          <Link to="/messages"><Button variant="outline">Retour à la messagerie</Button></Link>
          {sitId && <Link to={`/sits/${sitId}`}><Button>Voir la garde</Button></Link>}
        </div>
      </div>
    );
  }

  // Lot X3a (A-08) : le statut se teste avant la personne évaluée, qui n'est
  // chargée que pour une garde ouverte aux avis.
  if (sit && !isSitReviewable(sit)) {
    return (
      <div className="p-6 md:p-10 max-w-2xl mx-auto text-center">
        <p className="text-lg font-heading font-semibold mb-2">Garde non terminée</p>
        <p className="text-sm text-muted-foreground mb-4">Vous pourrez laisser un avis une fois la garde terminée.</p>
        <Link to={`/sits/${sitId}`}><Button variant="outline">Retour à la garde</Button></Link>
      </div>
    );
  }

  if (!sit || !reviewee) return <div className="p-6">Garde introuvable.</div>;

  const otherName = formatFirstName(reviewee.first_name) || "l'autre membre";
  const dateLabel = (d?: string | null) => (d ? new Date(`${d.slice(0, 10)}T12:00:00`).toLocaleDateString("fr-FR", { day: "numeric", month: "long" }) : "");
  const sitRange = sit.start_date && sit.end_date ? `Du ${dateLabel(sit.start_date)} au ${dateLabel(sit.end_date)}` : "";
  const heroCard = (
    <section className="rounded-[22px] border border-border bg-card p-5 space-y-3" data-testid="review-hero">
      <p className="text-[13px] font-bold uppercase tracking-[0.12em] text-primary">Garde terminée</p>
      <div className="flex items-center gap-3">
        {reviewee.avatar_url ? (
          <img src={avatarImageUrl(reviewee.avatar_url, 56)} alt="" className="h-14 w-14 rounded-full object-cover" />
        ) : (
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-muted font-heading text-xl font-semibold">{otherName.charAt(0)}</div>
        )}
        <div className="min-w-0">
          <p className="font-heading text-[22px] leading-tight text-foreground">{isOwnerReview ? `Avec ${otherName}` : `Chez ${otherName}`}</p>
          <p className="text-[15px] text-muted-foreground">{[sitRange, sit.title].filter(Boolean).join(" · ")}</p>
        </div>
      </div>
    </section>
  );
  const thanksDialog = (
      <Dialog open={showThanks} onOpenChange={(o) => { if (!o) closeThanksAndLeave(); }}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="font-heading">Merci pour votre avis</DialogTitle>
            <DialogDescription>
              {REVIEW_PUBLICATION_RULE}
            </DialogDescription>
          </DialogHeader>
          {/* Lot CLE11 : balade en fin de garde, quand la garde comptait un chien. */}
          {!isOwnerReview && sitId && <WalkAfterSit sitId={sitId} />}
          <div className="rounded-lg border border-border bg-muted/40 p-4 space-y-3">
            <p className="text-sm text-foreground">
              Vous avez apprécié votre expérience Guardiens ? Un avis Google nous aide à nous faire connaître et à
              soutenir la communauté.
            </p>
            <Button asChild variant="outline" className="w-full">
              <a
                href={GOOGLE_REVIEW_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => { void trackEvent("google_review_link_clicked", { metadata: { source: "review_thanks" } }); }}
              >
                Laisser un avis Google
              </a>
            </Button>
            <p className="text-[11px] text-muted-foreground">
              Facultatif, sans incidence sur votre avis Guardiens.
            </p>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={closeThanksAndLeave}>Fermer</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
  );

  // Lot FIN5 : l'avis déposé, son état, l'avis de l'autre une fois publié, et la suite.
  if (alreadyReviewed) {
    return (
      <div className="mx-auto max-w-2xl space-y-5 p-4 pb-16 md:p-10" data-testid="review-done">
        <Head><meta name="robots" content="noindex, nofollow" /></Head>
        {heroCard}
        {myReview && (
          <section className="space-y-2 rounded-[18px] border border-border bg-card p-5" data-testid="review-mine">
            <p className="text-[15px] font-semibold text-foreground">Votre avis sur {otherName}</p>
            <StarRating value={myReview.overall_rating || 0} onChange={() => {}} size="sm" readonly />
            {myReview.comment && <p className="text-[16px] leading-relaxed text-foreground">« {myReview.comment} »</p>}
            <p className="flex items-center gap-2 text-[14px] font-semibold text-primary" data-testid="review-state">
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden />
              {reviewStateLine(myReview, otherName)}
            </p>
          </section>
        )}
        {otherReview && (
          <section className="space-y-2 rounded-[18px] bg-muted/50 p-5" data-testid="review-theirs">
            <p className="text-[15px] font-semibold text-foreground">L'avis de {otherName} sur vous</p>
            <StarRating value={otherReview.overall_rating || 0} onChange={() => {}} size="sm" readonly />
            {otherReview.comment && <p className="text-[16px] leading-relaxed text-foreground">« {otherReview.comment} »</p>}
          </section>
        )}
        {isOwnerReview ? (
          <section className="space-y-3" data-testid="review-next">
            <p className="text-[13px] font-bold uppercase tracking-[0.12em] text-primary">Et ensuite</p>
            <h2 className="font-heading text-[24px] leading-tight text-foreground">Vos prochaines dates</h2>
            <p className="text-[16px] text-foreground/85">
              {canProposeFirst(myReview)
                ? `La même maison, les mêmes animaux : votre annonce est reprise. Vous pouvez la proposer d'abord à ${otherName}.`
                : "La même maison, les mêmes animaux : votre annonce est reprise, vous changez les dates et ce qui a bougé."}
            </p>
            <Button className="h-[52px] w-full rounded-full text-[16px] md:w-auto md:px-10" onClick={() => { void trackEvent("review_next_dates_clicked", { metadata: { sit_id: sitId } }); setNextDatesOpen(true); }} data-testid="review-next-dates" {...pinceauProps("Choisir mes prochaines dates")}>
              Choisir mes prochaines dates
            </Button>
            {user && sitId && (
              <NextDatesSheet
                open={nextDatesOpen}
                onOpenChange={setNextDatesOpen}
                sourceSitId={sitId}
                userId={user.id}
                sitter={reviewee?.id ? { id: reviewee.id, firstName: formatFirstName(reviewee.first_name) || "" } : null}
                canProposeFirst={canProposeFirst(myReview)}
              />
            )}
          </section>
        ) : (
          <section className="space-y-3" data-testid="review-next">
            <p className="text-[13px] font-bold uppercase tracking-[0.12em] text-primary">Et ensuite</p>
            <Button asChild variant="outline" className="h-[52px] w-full rounded-full text-[16px] md:w-auto md:px-10" {...lavisProps()}>
              <Link to="/annonces">Voir les gardes près de chez vous</Link>
            </Button>
          </section>
        )}
        <Link to={`/sits/${sitId}`} className="inline-flex min-h-11 items-center text-[15px] text-muted-foreground underline underline-offset-4">Voir la garde</Link>
        {thanksDialog}
      </div>
    );
  }

  // Lot FIN4 : question de fin de garde, puis le formulaire.
  if (endOutcome) {
    return (
      <div className="mx-auto max-w-2xl space-y-5 p-4 pb-16 md:p-10" data-testid="sit-end-page">
        <Head><meta name="robots" content="noindex, nofollow" /></Head>
        {heroCard}
        <SitEndOutcome result={endOutcome} sitId={sitId!} otherName={otherName} />
      </div>
    );
  }
  if (user && endRows === undefined) {
    return <div className="mx-auto max-w-2xl space-y-5 p-4 md:p-10">{heroCard}<p className="text-muted-foreground">Chargement…</p></div>;
  }
  const gate = user ? endGate(endRows ?? null, user.id) : { kind: "form" as const };
  if (gate.kind !== "form") {
    return (
      <div className="mx-auto max-w-2xl space-y-5 p-4 pb-16 md:p-10" data-testid="sit-end-page">
        <Head><meta name="robots" content="noindex, nofollow" /></Head>
        {heroCard}
        <SitEndCheck
          sitId={sitId!}
          gate={gate}
          otherName={otherName}
          onHappened={() => setEndRows((rows) => [
            ...(rows ?? []).filter((r) => r.user_id !== user!.id),
            { user_id: user!.id, answer: "happened", new_start_date: null, new_end_date: null },
          ])}
          onDone={setEndOutcome}
        />
      </div>
    );
  }

  return (
    <>
    <div className="p-4 md:p-10 max-w-2xl mx-auto pb-32">
      <Head><meta name="robots" content="noindex, nofollow" /></Head>

      <Link to={`/sits/${sitId}`} className="hidden md:inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6">
        <ArrowLeft className="h-4 w-4" /> Retour
      </Link>

      <div className="mb-6">{heroCard}</div>
      <h1 className="font-heading text-[26px] leading-tight text-foreground mb-1">Comment s'est passée la garde ?</h1>
      <p className="text-sm text-muted-foreground mb-6">{intro.subtitle}</p>
      <div className="mb-6 scroll-mt-28" id="review-field-note">
        <label className="text-sm font-medium mb-2 block">Note globale</label>
        <StarRating value={overallRating} onChange={setOverallRating} size="lg" />
        {noteFromEmail > 0 && overallRating === noteFromEmail && <p className="mt-1 text-[13px] text-muted-foreground">Note posée depuis l'email, modifiable.</p>}
      </div>

      <details className="mb-6 rounded-xl border border-border px-4 py-1" data-testid="review-criteria">
        <summary className="flex min-h-[52px] cursor-pointer items-center text-[16px] font-semibold">Détailler par critère <span className="ml-2 font-normal text-muted-foreground text-sm">facultatif</span></summary>
        <div className="space-y-4 pb-4">
        {criteria.map((criterion) => (
          <div key={criterion.key} className="flex items-center justify-between gap-4">
            <span className="text-sm text-muted-foreground">{criterion.label}</span>
            <StarRating
              value={subRatings[criterion.key] || 0}
              onChange={(value) => setSubRatings((prev) => ({ ...prev, [criterion.key]: value }))}
              size="sm"
            />
          </div>
        ))}
      </div>
      </details>
      <div className="mb-6 scroll-mt-28" id="review-field-recommend">
        <label className="text-sm font-medium mb-2 block">{intro.recommendation}</label>
        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => setWouldRecommend(true)}
            className={`flex items-center gap-2 px-4 py-3 min-h-[44px] rounded-lg border text-sm font-medium transition-colors ${
              wouldRecommend === true
                ? "bg-accent text-primary border-primary/30"
                : "border-border text-muted-foreground hover:bg-accent"
            }`}
          >
            Oui
          </button>
          <button
            type="button"
            onClick={() => setWouldRecommend(false)}
            className={`flex items-center gap-2 px-4 py-3 min-h-[44px] rounded-lg border text-sm font-medium transition-colors ${
              wouldRecommend === false
                ? "bg-destructive/10 border-destructive/30 text-destructive"
                : "border-border text-muted-foreground hover:bg-accent"
            }`}
          >
            Non
          </button>
        </div>
      </div>

      <details className="mb-8 rounded-xl border border-border px-4 py-1" data-testid="review-badges">
        <summary className="flex min-h-[52px] cursor-pointer items-center text-[16px] font-semibold">Écussons <span className="ml-2 font-normal text-muted-foreground text-sm">jusqu'à trois, facultatif</span></summary>
        <div className="pb-4">
        <BadgeSelector
          target={isOwnerReview ? "gardien" : "proprio"}
          selected={selectedBadges}
          onChange={setSelectedBadges}
          max={3}
        />
      </div>
      </details>

      <div className="mb-6">
        <label className="text-sm font-medium mb-2 block">
          {isOwnerReview ? "Un mot pour les prochains propriétaires" : "Un mot pour les prochains gardiens"} <span className="text-muted-foreground font-normal">({REVIEW_COMMENT_MIN} signes au moins)</span>
        </label>
        {sitId && (
          <AlmaReviewDraftBubble
            sitId={sitId}
            conversationId={conversationId}
            role={isOwnerReview ? "owner" : "sitter"}
            subRatings={subRatings}
            comment={comment}
            selectedBadges={selectedBadges}
            onDraft={(draft) => {
              setComment(draft);
              setUsedAlmaDraft(true);
            }}
          />
        )}
        <Textarea
          id="review-field-comment"
          value={comment}
          onChange={(e) => {
            setComment(e.target.value);
            if (usedAlmaDraft) setUsedAlmaDraft(false);
          }}
          placeholder={intro.placeholder}
          rows={6}
          className="scroll-mt-28 text-sm"
        />
        <p className={`text-xs mt-1 ${comment.trim().length >= REVIEW_COMMENT_MIN ? "text-primary" : "text-muted-foreground"}`}>
          {comment.trim().length >= REVIEW_COMMENT_MIN ? "C'est bon." : `${comment.trim().length}/${REVIEW_COMMENT_MIN} signes au moins`}
        </p>
      </div>


      {thanksDialog}
      {/* Legal RGPD notice */}
      <p className="text-[13px] text-muted-foreground mb-2">{REVIEW_PUBLICATION_RULE}</p>
      <details className="rounded-lg bg-muted/40 border border-border px-3 py-1 mb-8" data-testid="review-legal">
        <summary className="flex min-h-11 cursor-pointer items-center text-[13px] text-muted-foreground underline underline-offset-4">Règles des avis</summary>
        <p className="text-[12px] text-muted-foreground leading-relaxed pb-3">
          <strong>Informations légales :</strong> En soumettant cet avis, vous acceptez qu'il soit publié sur la plateforme,
          conformément aux articles L. 111-7-2 du Code de la consommation et au décret n° 2017-1436 relatif aux
          obligations d'information sur les avis en ligne. Système « double aveugle » : chaque avis est publié dès que
          les deux parties ont déposé le leur, ou au plus tard {REVIEW_STALE_DAYS} jours après son dépôt. L'équipe
          Guardiens peut masquer un avis contraire aux règles de la communauté. Vos données sont traitées sur la base de
          l'intérêt légitime (art. 6.1.f RGPD).
          L'autre partie sera notifiée par e-mail de votre dépôt d'avis, sans en voir le contenu avant publication.
          Vous disposez d'un droit d'accès, de rectification et de suppression (contact@guardiens.fr).
        </p>
      </details>

    </div>
      <div className="fixed bottom-[calc(var(--bottom-nav-h,0px)+var(--cookie-banner-h,0px))] md:bottom-[var(--cookie-banner-h,0px)] left-0 right-0 md:left-64 bg-card border-t border-border p-4 z-40 pb-[max(1rem,env(safe-area-inset-bottom))]">
        <div className="max-w-2xl mx-auto">
          {showMissing && missing.length > 0 && (
            <p className="mb-2 text-center text-[14px] text-foreground" data-testid="review-missing">Il manque : {missing.map((m) => m.label).join(", ")}</p>
          )}
          <Button className="w-full h-12 text-base font-semibold" onClick={handleSubmit} disabled={submitting} {...pinceauProps("Envoyer mon avis")}>
            {submitting ? "Envoi..." : "Envoyer mon avis"}
          </Button>
        </div>
      </div>
    </>
  );
};

export default LeaveReview;
