/**
 * Garde-fou global : redirige l'utilisateur connecté vers /onboarding/affinity
 * tant que le flag `mandatory_affinity_onboarding` est ON et qu'il lui manque
 * un des champs requis.
 *
 * Monté à l'intérieur d'AppLayout : ne touche pas les pages publiques
 * (Landing, /gardiens/:id, /annonces/:id, /login, /inscription…)
 * qui utilisent d'autres layouts. Pas de boucle : ignore la route
 * /onboarding/affinity elle-même.
 */
import { useEffect } from "react";
import { useLocation, useNavigate } from "@/lib/router-compat";
import { useAuth } from "@/contexts/AuthContext";
import { useFeatureFlag, getFlag } from "@/hooks/useFeatureFlag";
import { useAffinityOnboardingStatus } from "@/hooks/useAffinityOnboardingStatus";
import { isPublishPath, rememberPublishIntent } from "@/lib/postOnboardingIntent";
import { isAffinityOnboardingSnoozed, isGateAlwaysOpenPath, isGateOpenProfileFocus } from "@/lib/onboardingGateRules";
// Lot ONB1 : arrivalFlag est déjà dans la coquille (useArrivalV2Account), plus de copie locale.
import { isArrivalV2Account } from "@/lib/arrivalFlag";
import { WELCOME_FLAG } from "@/lib/welcomeFlag";

/**
 * Lot ONB3 (25/11/2026) : un compte à double rôle va vers l'écran du jeu qui
 * manque. Gardien incomplet : G2 (`/arrivee/garder`). Gardien complet et
 * propriétaire incomplet : P3 (`/arrivee/affinites`). Avant, il partait
 * toujours vers G2 ; G2 et G3 n'écrivent que sitter_profiles, le jeu
 * propriétaire restait vide et la porte le renvoyait vers G2 sans fin
 * (11 comptes inscrits depuis le 01/11, un membre a terminé G3 17 fois).
 * `r` est déjà encodé.
 */
export function gateArrivalTarget(s: { needsSitter: boolean; needsOwner: boolean }, r: string): string {
  if (!s.needsSitter && s.needsOwner) return `/arrivee/affinites?redirect=${r}`;
  return `/arrivee/garder?flow=sitter&next=${r}`;
}

const OnboardingGate = () => {
  const { user, loading } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const { enabled, appliesSince, loading: flagLoading } = useFeatureFlag("mandatory_affinity_onboarding");
  const status = useAffinityOnboardingStatus();

  // Lot 2 : première ouverture de l'application installée, N1 reprend à l'étape 2.
  useEffect(() => {
    if (!user || location.pathname.startsWith("/arrivee/")) return;
    try {
      const pending = localStorage.getItem("guardiens_arrival_n1_pending");
      if (pending && matchMedia("(display-mode: standalone)").matches) navigate(pending, { replace: true });
    } catch { /* rien */ }
  }, [user, location.pathname, navigate]);

  useEffect(() => {
    if (loading || flagLoading || status.loading) return;
    if (!user || !enabled || !status.needsOnboarding) return;
    // Scoping : ne redirige que les comptes créés après la date de bascule.
    // Les comptes antérieurs gardent le nudge doux (AffinityMissingCTA).
    // Si applies_since est absent en base, on retombe sur un scope permissif
    // (aucune redirection) pour ne jamais bloquer les anciens par défaut.
    if (!appliesSince) return;
    if (!status.profileCreatedAt) return;
    if (new Date(status.profileCreatedAt).getTime() < new Date(appliesSince).getTime()) return;
    const path = location.pathname;
    // Routes à ne jamais interrompre (lot G1 : messagerie, annonces,
    // candidatures, gardes et compte en plus de l'onboarding lui-même).
    // Lot J1 : publier une première demande passe avant l'onboarding
    // affinité ; il est proposé après la publication (page suivante).
    if (isGateAlwaysOpenPath(path) || isPublishPath(path)) return;
    // Lot Z2 (B-15) : « Dispo » (/profile?focus=availability) reste ouvert.
    if (isGateOpenProfileFocus(path, location.search)) return;
    // Lot G1 : « Plus tard » reporte la porte de 24 h.
    if (isAffinityOnboardingSnoozed()) return;
    const redirect = `${location.pathname}${location.search}${location.hash}`;
    rememberPublishIntent(redirect);
    // Lot 1 : un propriétaire v2 incomplet reprend le parcours d'arrivée.
    // Lu seulement au moment de rediriger : aucune lecture de plus sur /dashboard.
    const fallback = `/onboarding/affinity?redirect=${encodeURIComponent(redirect)}`;
    let cancelled = false;
    void Promise.all([getFlag("arrival_v2"), getFlag(WELCOME_FLAG)]).then(([arrival, welcome]) => {
      if (cancelled) return;
      // Lot ACC1 : dans le nouvel accueil, seul le lieu manque vraiment. Les animaux et la façon de venir se
      // demandent à la candidature, le gardien idéal après la publication : la porte ne les réclame plus.
      if (isArrivalV2Account(welcome, status.profileCreatedAt)) {
        if (status.needsPostal) navigate(`/arrivee/accueil/moi?next=${encodeURIComponent(redirect)}`, { replace: true });
        return;
      }
      if (!isArrivalV2Account(arrival, status.profileCreatedAt)) { navigate(fallback, { replace: true }); return; }
      const r = encodeURIComponent(redirect);
      if (user.role === "owner") {
        navigate(status.needsPostal ? `/arrivee/vous?next=${r}` : `/arrivee/affinites?redirect=${r}`, { replace: true });
        return;
      }
      // Lot 2 : gardien (et entraide, seul le code postal manque) reprend G1 ou G2.
      const flow = status.needsSitter || status.needsOwner ? "sitter" : "entraide";
      navigate(status.needsPostal ? `/arrivee/vous?flow=${flow}&next=${r}` : gateArrivalTarget(status, r), { replace: true });
    });
    return () => { cancelled = true; };
  }, [loading, flagLoading, status.loading, status.needsOnboarding, status.needsPostal, status.needsSitter, status.needsOwner, status.profileCreatedAt, user, enabled, appliesSince, location, navigate]);

  return null;
};

export default OnboardingGate;
