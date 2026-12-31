/**
 * Lot ACC6 (31/12/2026) : l'onglet resté sur /inscription pendant que la personne confirme son email
 * dans un autre se connecte tout seul. Il partait au tableau de bord et sautait l'accueil
 * (jusqu'à 21 inscriptions par email sur 74 depuis le 10/12). Un compte neuf pas encore accueilli passe par
 * /bienvenue, qui garde sa destination ; tous les autres comptes vont où ils allaient.
 */
import { useEffect, useState } from "react";
import { Navigate } from "@/lib/router-compat";
import { useNouvelAccueil } from "@/hooks/useNouvelAccueil";
import { fetchMyProfile } from "@/lib/myProfile";
import { welcomeTarget } from "@/lib/arrival";

export default function ApresInscription({ userId, destination }: { userId: string; destination: string }) {
  const accueil = useNouvelAccueil(userId);
  const [seen, setSeen] = useState<boolean | null>(null);
  useEffect(() => {
    let cancelled = false;
    fetchMyProfile(userId, { fresh: true })
      .then(({ data }) => { if (!cancelled) setSeen(!data || !!(data as { arrival_welcome_seen_at?: string | null }).arrival_welcome_seen_at); })
      .catch(() => { if (!cancelled) setSeen(true); });
    return () => { cancelled = true; };
  }, [userId]);
  if (!accueil.ready || seen === null) return <div className="min-h-screen flex items-center justify-center text-muted-foreground">Chargement...</div>;
  return <Navigate to={accueil.on && !seen ? welcomeTarget(destination) : destination} replace />;
}
