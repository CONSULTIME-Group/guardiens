/**
 * Lot ACC1 : /bienvenue et /arrivee/affinites servent l'ancien ou le nouvel accueil selon l'interrupteur
 * arrival_v3 et la date du compte. Éteint : rien ne change. L'éteindre suffit à revenir en arrière.
 */
import { Suspense, useEffect, useState } from "react";
import { lazyWithRetry as lazy } from "@/lib/lazyWithRetry";
import { useNavigate, useSearchParams } from "@/lib/router-compat";
import { useAuth } from "@/contexts/AuthContext";
import { fetchMyProfile } from "@/lib/myProfile";
import { isExplicitNext, safeNext } from "@/lib/arrival";
import { stepPath } from "@/lib/welcome";
import { useNouvelAccueil } from "@/hooks/useNouvelAccueil";

const Bienvenue = lazy(() => import("@/pages/arrival/Bienvenue"));
const ArriveeAffinites = lazy(() => import("@/pages/arrival/ArriveeAffinites"));
const GardienIdeal = lazy(() => import("./GardienIdeal"));

/** Où commence un compte neuf : son geste s'il en a un en tête, l'esprit du site sinon ; déjà accueilli, sa destination. */
export function welcomeEntry(next: string, seen: boolean): string {
  if (seen) return next;
  return isExplicitNext(next) ? stepPath("moi", next) : stepPath("esprit");
}

function Entree() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const next = safeNext(params.get("next"));
  const [seen, setSeen] = useState<boolean | null>(null);
  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    fetchMyProfile(user.id, { fresh: true }).then(({ data }) => { if (!cancelled) setSeen(!!(data as { arrival_welcome_seen_at?: string | null } | null)?.arrival_welcome_seen_at); }).catch(() => { if (!cancelled) setSeen(false); });
    return () => { cancelled = true; };
  }, [user]);
  useEffect(() => { if (seen !== null) navigate(welcomeEntry(next, seen), { replace: true }); }, [seen, next, navigate]);
  return null;
}

export function BienvenueSelon() {
  const { user } = useAuth();
  const v3 = useNouvelAccueil(user?.id);
  if (!v3.ready) return null;
  return v3.on ? <Entree /> : <Suspense fallback={null}><Bienvenue /></Suspense>;
}
export function AffinitesSelon() {
  const { user } = useAuth();
  const v3 = useNouvelAccueil(user?.id);
  if (!v3.ready) return null;
  return <Suspense fallback={null}>{v3.on ? <GardienIdeal /> : <ArriveeAffinites />}</Suspense>;
}
